// Strict nonrepeat + piecewise-constant output shift (F3), periodic first-layer key.
// Exact iid/native-Markov marginal and MAP; blind iid key proposals, fit-only Markov selection.
// C++17, no dependencies. Usage: control <donor 0/1/2> <seed> <q> <length> <cut> <starts> <passes>
// or original <q> <cut> <starts> <passes> (p40 body--53 for q8; p15 body--22 for q16).
#include <algorithm>
#include <array>
#include <cassert>
#include <chrono>
#include <cmath>
#include <cstdlib>
#include <fstream>
#include <future>
#include <iomanip>
#include <iostream>
#include <limits>
#include <numeric>
#include <random>
#include <regex>
#include <sstream>
#include <stdexcept>
#include <string>
#include <vector>
using namespace std;
constexpr int A=29;
constexpr double stay=.814,jump=.186/28;
constexpr double NEG=-numeric_limits<double>::infinity();
using V=vector<int>;
using Row=array<double,A>;
using Matrix=array<Row,A>;
int mod(int x){x%=A;return x<0?x+A:x;}
string read(const string& p){ifstream f(p,ios::binary);if(!f)throw runtime_error("cannot read "+p);return string(istreambuf_iterator<char>(f),{});}
const array<string,A> names={"F","U","TH","O","R","C","G","W","H","N","I","J","EO","P","X","S","T","B","E","M","L","NG","OE","D","A","AE","Y","IA","EA"};
V runes(const string& raw){
  vector<pair<string,int>> tok;for(int i=0;i<A;i++)tok.push_back({names[i],i});
  for(auto x:vector<pair<string,int>>{{"V",1},{"K",5},{"Z",15},{"Q",5},{"ING",21},{"IO",27}})tok.push_back(x);
  stable_sort(tok.begin(),tok.end(),[](auto a,auto b){return a.first.size()>b.first.size();});
  V out;string w;auto flush=[&]{for(size_t i=0;i<w.size();){bool found=false;for(auto& t:tok)if(w.compare(i,t.first.size(),t.first)==0){out.push_back(t.second);i+=t.first.size();found=true;break;}if(!found)i++;}w.clear();};
  for(unsigned char c:raw){if(c>='a'&&c<='z')c-=32;if(c>='A'&&c<='Z')w+=char(c);else if(!w.empty())flush();}if(!w.empty())flush();return out;
}
vector<V> corpus(const string& s){
  vector<V> pages(58);regex re("\"page\"\\s*:\\s*([0-9]+)");int found=0;
  for(sregex_iterator i(s.begin(),s.end(),re),e;i!=e;++i){int p=stoi((*i)[1]);if(p<0||p>=58)throw runtime_error("page outside corpus");
    size_t pos=i->position()+i->length(),k=s.find("\"indices\"",pos),l=s.find('[',k),r=s.find(']',l);if(k==string::npos||l==string::npos||r==string::npos)throw runtime_error("missing indices");
    string v=s.substr(l+1,r-l-1);for(size_t j=0;j<v.size();){if(v[j]>='0'&&v[j]<='9'){size_t n=0;int x=stoi(v.substr(j),&n);if(x<0||x>=A)throw runtime_error("bad GP");pages[p].push_back(x);j+=n;}else j++;}found++;
  }if(found!=58)throw runtime_error("expected 58 pages");return pages;
}
struct LM{Row pi;Matrix M;};
LM train(const vector<V>& data){
  Row n{};Matrix b{};for(auto& x:data){size_t end=x.size()*57/100;for(size_t i=0;i<end;i++){n[x[i]]++;if(i)b[x[i-1]][x[i]]++;}}
  double total=accumulate(n.begin(),n.end(),0.);LM m;for(int p=0;p<A;p++)m.pi[p]=(n[p]+.5)/(total+.5*A);
  for(int p=0;p<A;p++){double d=accumulate(b[p].begin(),b[p].end(),0.);for(int r=0;r<A;r++)m.M[p][r]=(b[p][r]+12*m.pi[r])/(d+12);}
  return m;
}
struct Plan{V k,delta,retry,rdiff;bool valid;};
Plan plan(const V& K){
  int q=K.size();Plan p{K,V(q),V(q),V(q),false};for(int i=1;i<q;i++)if(K[i]!=K[0])p.valid=true;
  if(!p.valid)return p;
  for(int j=0;j<q;j++){int k=(j+1)%q,r=(k+1)%q;p.delta[j]=mod(K[k]-K[j]);while(K[r]==K[k])r=(r+1)%q;p.retry[j]=r;p.rdiff[j]=mod(K[r]-K[k]);}return p;
}
V differences(const V& C){V d;for(size_t i=1;i<C.size();i++)d.push_back(mod(C[i]-C[i-1]));return d;}
struct Score{double total,fit,held;};
Score likelihood(const V& D,const V& K,const LM& m,bool markov,int origin=-1,int cut=-1){
  Plan p=plan(K);if(!p.valid)return {NEG,NEG,NEG};int q=K.size(),N=q*A;vector<double>a(N),b(N);
  for(int j=0;j<q;j++)if(origin<0||j==origin)for(int r=0;r<A;r++)a[j*A+r]=m.pi[r]/(origin<0?q:1);
  double L=-log(double(A)),Lf=cut==1?L:0; if(cut<0)cut=D.size()+1;
  for(size_t t=0;t<D.size();t++){int d=D[t];fill(b.begin(),b.end(),0.);
    for(int j=0;j<q;j++){
      const double* src=&a[j*A];double* dst=&b[((j+1)%q)*A],*rt=&b[p.retry[j]*A];
      double mass=accumulate(src,src+A,0.);if(mass==0)continue;
      const int delta=p.delta[j];int ex=delta,st=mod(delta-d);double retryW=d==p.rdiff[j]?stay:jump;
      for(int r=0;r<A;r++){
        double excluded=src[ex]*(markov?m.M[ex][r]:m.pi[r]),base;
        if(markov){base=0;for(int v=0;v<A;v++)base+=src[v]*m.M[v][r];}
        else base=mass*m.pi[r];
        dst[r]+=jump*max(0.,base-excluded);
        if(d)dst[r]+=(stay-jump)*src[st]*(markov?m.M[st][r]:m.pi[r]);
        rt[r]+=retryW*excluded;
        if(++ex==A)ex=0;if(++st==A)st=0;
      }
    }
    double z=accumulate(b.begin(),b.end(),0.);if(!(z>0))return {NEG,NEG,NEG};L+=log(z);
    for(double& v:b)v/=z;swap(a,b);if(int(t)+2==cut)Lf=L;
  }
  int n=D.size()+1;if(cut==n)Lf=L;return {L/n,Lf/cut,cut<n?(L-Lf)/(n-cut):0.};
}
Score bruteLikelihood(const V& D,const V& K,const LM& m,bool markov,int origin=-1){
  Plan p=plan(K);int q=K.size();vector<double>a(q*A),b(q*A);for(int j=0;j<q;j++)if(origin<0||j==origin)for(int r=0;r<A;r++)a[j*A+r]=m.pi[r]/(origin<0?q:1);
  double L=-log(double(A));for(int d:D){fill(b.begin(),b.end(),0.);
    for(int j=0;j<q;j++)for(int x=0;x<A;x++)for(int r=0;r<A;r++){
      int h=mod(r-x+p.delta[j]),k=(j+1)%q;if(!h){k=p.retry[j];h=p.rdiff[j];}
      b[k*A+r]+=a[j*A+x]*(markov?m.M[x][r]:m.pi[r])*(d==h?stay:jump);
    }double z=accumulate(b.begin(),b.end(),0.);L+=log(z);for(double& v:b)v/=z;swap(a,b);
  }return {L/(D.size()+1),0,0};
}
struct Plant{V P,C,S,J;};
Plant sender(const V& P,const V& K,const V& shifts,int origin=0){
  if(!plan(K).valid)throw runtime_error("constant key");if(P.size()!=shifts.size())throw runtime_error("shift length");
  Plant z{P,{},shifts,{}};int j=origin,a=-1,q=K.size();
  for(size_t i=0;i<P.size();i++){int guard=0;while(mod(P[i]+K[j%q])==a){j++;if(++guard>=q)throw runtime_error("invalid retry");}a=mod(P[i]+K[j%q]);z.C.push_back(mod(a+shifts[i]));z.J.push_back(j++);}
  return z;
}
Plant generate(const V& P,const V& K,uint32_t seed){
  mt19937 R(seed);uniform_int_distribution<int> uniform(0,A-1),delta(1,A-1);uniform_real_distribution<double> u(0,1);
  V S;int s=uniform(R);for(size_t i=0;i<P.size();i++){if(i&&u(R)<.186)s=mod(s+delta(R));S.push_back(s);}return sender(P,K,S);
}
struct Decoded{V P,S,J;double score;};
Decoded decode(const V& C,const V& K,const LM& m,int origin){
  Plan p=plan(K);int q=K.size(),N=q*A,n=C.size();V D=differences(C);vector<double>a(N,NEG),b(N);vector<int> back(size_t(n)*N,-1);
  for(int r=0;r<A;r++)a[origin*A+r]=log(m.pi[r])-log(double(A));
  Matrix logM;for(int i=0;i<A;i++)for(int j=0;j<A;j++)logM[i][j]=log(m.M[i][j]);
  double ls=log(stay),lj=log(jump);
  for(int t=1;t<n;t++){fill(b.begin(),b.end(),NEG);int d=D[t-1];
    for(int j=0;j<q;j++)for(int x=0;x<A;x++){int id=j*A+x;if(!isfinite(a[id]))continue;for(int r=0;r<A;r++){
      int h=mod(r-x+p.delta[j]),k=(j+1)%q;if(!h){k=p.retry[j];h=p.rdiff[j];}
      int next=k*A+r;double v=a[id]+logM[x][r]+(d==h?ls:lj);if(v>b[next]){b[next]=v;back[size_t(t)*N+next]=id;}
    }}swap(a,b);
  }
  int id=max_element(a.begin(),a.end())-a.begin();Decoded out{V(n),V(n),{},a[id]/n};V phases(n);
  for(int t=n-1;t>=0;t--){out.P[t]=id%A;phases[t]=id/A;out.S[t]=mod(C[t]-out.P[t]-K[phases[t]]);if(t)id=back[size_t(t)*N+id];}
  Plant z=sender(out.P,K,out.S,origin);if(z.C!=C)throw runtime_error("MAP replay mismatch");for(int t=0;t<n;t++)if(z.J[t]%q!=phases[t])throw runtime_error("phase replay mismatch");out.J=z.J;return out;
}
V normalize(V K){int x=K[0];for(int& v:K)v=mod(v-x);return K;}
V rotateK(const V& K,int s){V r;for(size_t i=0;i<K.size();i++)r.push_back(K[(i+s)%K.size()]);return normalize(r);}
int matches(const V& K,const V& L){int best=0;for(size_t s=0;s<K.size();s++){array<int,A> f{};for(size_t i=0;i<K.size();i++)f[mod(K[i]-L[(i+s)%L.size()])]++;best=max(best,*max_element(f.begin(),f.end()));}return best;}
struct Proposal{V K;double score;long long calls;int start;};
Proposal optimize(const V& D,const LM& m,int q,int start,int passes){
  mt19937 R(0x6b8b4567U+unsigned(start)*2654435761U);uniform_int_distribution<int> pick(0,A-1);V K(q);for(int& x:K)x=pick(R);K=normalize(K);long long calls=0;
  auto score=[&](const V& k){calls++;return likelihood(D,k,m,false).total;};double best=score(K);
  vector<pair<int,int>> intervals;for(int l=1;l<q;l++)for(int r=l;r<q;r++)intervals.push_back({l,r});
  for(int pass=0;pass<passes;pass++){
    shuffle(intervals.begin(),intervals.end(),R);bool changed=false;
    for(auto [l,r]:intervals){
      V base=K,bestK=K;double v=best;
      for(int d=1;d<A;d++){V x=base;for(int j=l;j<=r;j++)x[j]=mod(x[j]+d);double z=score(x);if(z>v+1e-10){v=z;bestK=move(x);}}
      if(v>best+1e-10){K=move(bestK);best=v;changed=true;}
    }
    if(!changed)break;
  }return {K,best,calls,start};
}
string jsonV(const V& v){ostringstream o;o<<"[";for(size_t i=0;i<v.size();i++){if(i)o<<",";o<<v[i];}o<<"]";return o.str();}
string plain(const V& P){string s;for(int p:P)s+=names[p];return s;}
void selftest(){
  LM m;for(int p=0;p<A;p++)m.pi[p]=(p+1)/435.;for(int p=0;p<A;p++){double sum=0;for(int r=0;r<A;r++)sum+=(p+r*7)%A+1;for(int r=0;r<A;r++)m.M[p][r]=((p+r*7)%A+1)/sum;}
  V K={0,0,1,9,9,5,0,3},P={1,1,2,3,4,8,6,5,2,3,0,28,5,8,1};auto z=generate(P,K,3301);V D=differences(z.C);
  for(bool b:{false,true})for(int origin:{-1,0,3})if(abs(likelihood(D,K,m,b,origin).total-bruteLikelihood(D,K,m,b,origin).total)>1e-12)throw runtime_error("fast marginal != direct");
  auto d=decode(z.C,K,m,0);if(!isfinite(d.score))throw runtime_error("MAP test");if(abs(likelihood(D,K,m,true,0).total-likelihood(D,normalize(K),m,true,0).total)>1e-12)throw runtime_error("gauge");
}
int main(int argc,char** argv){
  try{
    selftest();if(argc>1&&string(argv[1])=="selftest"){cout<<"PASS exact fast/direct marginal, MAP replay and gauge\n";return 0;}
    vector<V> donors;for(string p:{"resources/control/shakespeare_first300k.txt","resources/control/gibran_prophet_58585.txt","resources/control/emerson_essays_2944.txt"})donors.push_back(runes(read(p)));
    LM lm=train(donors);bool original=argc>1&&string(argv[1])=="original";
    int donor=original?-1:(argc>2?stoi(argv[2]):1),seed=original?0:(argc>3?stoi(argv[3]):20261128),q=original?(argc>2?stoi(argv[2]):8):(argc>4?stoi(argv[4]):8);
    int length=original?(q==8?3000:1883):(argc>5?stoi(argv[5]):3000);
    int cut=original?(argc>3?stoi(argv[3]):(q==8?2000:1479)):(argc>6?stoi(argv[6]):2000);
    int starts=original?(argc>4?stoi(argv[4]):8):(argc>7?stoi(argv[7]):8),passes=original?(argc>5?stoi(argv[5]):4):(argc>8?stoi(argv[8]):4);
    if(q<2||q>32||cut<=1||cut>=length||starts<1||starts>64||passes<1||passes>12)throw runtime_error("bad args");
    V C,truth,P;Plant z;
    if(original){auto pages=corpus(read("resources/liber-primus/lp2-corpus.json"));int begin=q==8?40:15,end=q==8?53:22,skip=q==8?8:20;
      C.insert(C.end(),pages[begin].begin()+skip,pages[begin].end());for(int p=begin+1;p<=end;p++)C.insert(C.end(),pages[p].begin(),pages[p].end());
    }else{
      if(donor<0||donor>2)throw runtime_error("bad donor");
      mt19937 R(seed);uniform_int_distribution<int> pick(0,A-1);for(int j=0;j<q;j++)truth.push_back(pick(R));
      int off=donors[donor].size()*57/100+(donor==0?3000:donor==1?5000:10000);
      if(off+length>int(donors[donor].size()))throw runtime_error("short donor");
      P=V(donors[donor].begin()+off,donors[donor].begin()+off+length);z=generate(P,truth,uint32_t(seed)^0x12345678U);C=z.C;
    }
    if(int(C.size())!=length)throw runtime_error("length mismatch "+to_string(C.size()));
    V D=differences(C),F(D.begin(),D.begin()+cut-1);
    vector<Proposal> rows;const int batch=4;
    for(int b=0;b<starts;b+=batch){
      vector<future<Proposal>> jobs;for(int j=b;j<min(starts,b+batch);j++)jobs.push_back(async(launch::async,[&,j]{return optimize(F,lm,q,j,passes);}));
      for(auto& job:jobs){auto x=job.get();cerr<<"proposal "<<x.start<<" iid "<<setprecision(10)<<x.score<<" calls "<<x.calls;if(!original)cerr<<" matches "<<matches(x.K,truth);cerr<<"\n";rows.push_back(move(x));}
    }
    sort(rows.begin(),rows.end(),[](auto&a,auto&b){return a.score>b.score;});
    double best=NEG;V selected;int start=-1;vector<V> seen;
    for(auto& row:rows){V canonical=rotateK(row.K,0);for(int s=1;s<q;s++)canonical=min(canonical,rotateK(row.K,s));if(find(seen.begin(),seen.end(),canonical)!=seen.end())continue;seen.push_back(canonical);
      for(int s=0;s<q;s++){auto k=rotateK(row.K,s);double v=likelihood(F,k,lm,true,0).total;if(v>best){best=v;selected=k;start=row.start;}}
    }
    if(selected.empty())throw runtime_error("no candidate");Score L=likelihood(D,selected,lm,true,0,cut);Decoded d=decode(C,selected,lm,0);
    ostringstream o;o<<setprecision(12)<<"{\"schema\":1,\"original\":"<<(original?"true":"false")<<",\"q\":"<<q<<",\"length\":"<<length<<",\"cut\":"<<cut<<",\"starts\":"<<starts<<",\"passes\":"<<passes<<",\"selected\":"<<jsonV(selected)<<",\"start\":"<<start<<",\"fit\":"<<L.fit<<",\"held\":"<<L.held<<",\"map\":"<<d.score;
    if(!original){auto tl=likelihood(D,truth,lm,true,0,cut);int right=0,held=0;for(int i=0;i<length;i++){right+=d.P[i]==P[i];if(i>=cut)held+=d.P[i]==P[i];}o<<",\"donor\":"<<donor<<",\"seed\":"<<seed<<",\"truth\":"<<jsonV(truth)<<",\"matches\":"<<matches(selected,truth)<<",\"truthFit\":"<<tl.fit<<",\"truthHeld\":"<<tl.held<<",\"plainAccuracy\":"<<double(right)/length<<",\"heldAccuracy\":"<<double(held)/(length-cut);}
    o<<",\"proposals\":[";for(size_t i=0;i<rows.size();i++){if(i)o<<",";auto& x=rows[i];o<<"{\"start\":"<<x.start<<",\"K\":"<<jsonV(x.K)<<",\"iid\":"<<x.score<<",\"calls\":"<<x.calls;if(!original)o<<",\"matches\":"<<matches(x.K,truth);o<<"}";}o<<"],\"plaintextIndices\":"<<jsonV(d.P)<<",\"shifts\":"<<jsonV(d.S)<<",\"acceptedClock\":"<<jsonV(d.J)<<",\"plain\":\""<<plain(d.P)<<"\",\"replay\":true}\n";
    string result=o.str();if(const char* out=getenv("SFT_OUTPUT")){ofstream f(out);f<<result;}cout<<result;return 0;
  }catch(const exception& e){cerr<<"ERROR: "<<e.what()<<"\n";return 1;}
}
