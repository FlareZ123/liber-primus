// Exact phase-block relaxation for GP29 additive periodic keys with literal-F holds.
// Build: g++ -O3 -std=c++17 lp2_fhold_phase_block_capacity.cpp -o fhold_capacity
#include <algorithm>
#include <array>
#include <cstdint>
#include <fstream>
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>
using namespace std;
constexpr int A=29, BAD=-100000;
struct Run { vector<int> c; int at; };
struct Result { int score; vector<int> key; };
struct Solver {
 const vector<int>& ct; int q,n; uint32_t targets; vector<Run> runs; vector<int> R,Z;
 Solver(const vector<int>& c,int period,uint32_t mask):ct(c),q(period),targets(mask) {
  if(q<1||q>64||ct.empty()||ct.size()>20000||(targets&1)||!(targets>>1))throw runtime_error("invalid input");
  vector<int> v; int at=0;
  for(int x:ct){if(x<0||x>=A)throw runtime_error("GP index");if(x==0){runs.push_back({v,at});at+=int(v.size())+1;v.clear();}else v.push_back(x);}
  runs.push_back({v,at});n=int(runs.size());R.resize(q*A*n*q);Z.resize(q*A*n*q);
  for(int t=0;t<n;t++)for(int h=0;h<q;h++){
   int s=(runs[t].at%q-h+q)%q,jz=(s+int(runs[t].c.size()))%q;
   vector<array<int,A>> hist(q);
   for(int i=0;i<int(runs[t].c.size());i++)hist[(s+i)%q][runs[t].c[i]]++;
   for(int j=0;j<q;j++)for(int k=0;k<A;k++){
    int score=0;for(int x=1;x<A;x++)if((targets>>x)&1)score+=hist[j][(k+x)%A];
    int i=((j*A+k)*n+t)*q+h; R[i]=hist[j][k]?BAD:score;
    Z[i]=j==jz?(k==0?BAD:int((targets>>((A-k)%A))&1)):0;
   }
  }
 }
 // State h is the number of preceding holds modulo q; phase=(absolute position-h) mod q.
 template<int B> int eval(const array<int,B>& js,const array<int,B>& ks) const {
  int v[64],u[65];fill(v,v+q,BAD);v[0]=0;
  const int* rp[B];const int* zp[B];
  for(int i=0;i<B;i++){rp[i]=&R[(js[i]*A+ks[i])*n*q];zp[i]=&Z[(js[i]*A+ks[i])*n*q];}
  for(int t=0;t<n;t++){
   for(int h=0;h<q;h++){int r=v[h];for(int i=0;i<B;i++)r+=rp[i][h];u[h+1]=max(BAD,r);}
   if(t==n-1)return max(-1,*max_element(u+1,u+q+1));
   u[0]=u[q];
   for(int h=0;h<q;h++){int r=u[h+1];for(int i=0;i<B;i++)r+=zp[i][h];v[h]=max(u[h],r);}
   for(int i=0;i<B;i++){rp[i]+=q;zp[i]+=q;}
  }
  throw runtime_error("no final run");
 }
 // Independent position-level recurrence, ordinary consuming phase rather than hold offset.
 int direct(const vector<int>& js,const vector<int>& ks) const {
  vector<int> key(q,-1),v(q,-1),w(q,-1);v[0]=0;
  for(size_t i=0;i<js.size();i++)key[js[i]]=ks[i];
  for(int c:ct){fill(w.begin(),w.end(),-1);for(int j=0;j<q;j++)if(v[j]>=0){
   if(c==0)w[j]=max(w[j],v[j]);
   int k=key[j],p=k<0?-1:(c-k+A)%A;
   if(p!=0){int score=(p>0)?int((targets>>p)&1):0;w[(j+1)%q]=max(w[(j+1)%q],v[j]+score);}
  }v.swap(w);}return *max_element(v.begin(),v.end());
 }
 template<int B> Result enumerate(const vector<int>& jsv) const {
  array<int,B> js{},ks{};for(int i=0;i<B;i++)js[i]=jsv.at(i);
  Result best{-1,{}};
  for(;;){int s=eval<B>(js,ks);if(s>best.score){best={s,vector<int>(ks.begin(),ks.end())};}
   int p=0;while(p<B&&++ks[p]==A){ks[p]=0;p++;}if(p==B)break;}
  return best;
 }
 Result block4(const vector<int>& js) const {
  array<int,4> J{},k{};for(int i=0;i<4;i++)J[i]=js.at(i);
  // Exact scores on every proper nonempty subset. Any partition into two
  // such subsets bounds a full tuple because each subset relaxes the rest.
  array<vector<int>,16> tab,pos;
  for(int m=1;m<15;m++){
   for(int i=0;i<4;i++)if((m>>i)&1)pos[m].push_back(i);
   int b=int(pos[m].size()),count=1;for(int i=0;i<b;i++)count*=A;tab[m].resize(count);
   for(int code=0;code<count;code++){
    array<int,3> jj{},kk{};int v=code;
    for(int i=0;i<b;i++){jj[i]=J[pos[m][i]];kk[i]=v%A;v/=A;}
    tab[m][code]=b==1?eval<1>({jj[0]},{kk[0]}):b==2?eval<2>({jj[0],jj[1]},{kk[0],kk[1]}):eval<3>(jj,kk);
   }
  }
  struct Candidate{int ub,code;};vector<Candidate> cand;cand.reserve(A*A*A*A);
  for(int code=0;code<A*A*A*A;code++){
   int v=code;for(int i=0;i<4;i++){k[i]=v%A;v/=A;}int ub=int(ct.size());
   for(int m=1;m<8;m++){
    int cm=15^m,x=0,y=0,mul=1;for(int i:pos[m]){x+=k[i]*mul;mul*=A;}
    mul=1;for(int i:pos[cm]){y+=k[i]*mul;mul*=A;}
    if(tab[m][x]<0||tab[cm][y]<0){ub=-1;break;}ub=min(ub,tab[m][x]+tab[cm][y]);
   }if(ub>=0)cand.push_back({ub,code});
  }
  sort(cand.begin(),cand.end(),[](auto a,auto b){return a.ub>b.ub||(a.ub==b.ub&&a.code<b.code);});
  Result best{-1,{}};
  for(auto a:cand){if(a.ub<=best.score)break;int v=a.code;for(int i=0;i<4;i++){k[i]=v%A;v/=A;}
   int s=eval<4>(J,k);if(s>best.score)best={s,vector<int>(k.begin(),k.end())};}
  return best;
 }
 Result block(const vector<int>& js) const {
  Result r;
  switch(js.size()){case 1:r=enumerate<1>(js);break;case 2:r=enumerate<2>(js);break;case 3:r=enumerate<3>(js);break;case 4:r=block4(js);break;default:throw runtime_error("block size");}
  if(r.score<0||direct(js,r.key)!=r.score)throw runtime_error("independent witness replay failed");return r;
 }
};
// Exhaustively enumerate visible-F masks independently, including the two zero transitions.
int brute(const vector<int>& ct,int q,uint32_t mask,const vector<int>& js,const vector<int>& ks){
 vector<int> key(q,-1);for(size_t i=0;i<js.size();i++)key[js[i]]=ks[i];int z=count(ct.begin(),ct.end(),0),best=-1;
 if(z>20)throw runtime_error("toy too large");
 for(int m=0;m<(1<<z);m++){int j=0,b=0,s=0;bool ok=true;for(int c:ct){if(c==0&&((m>>b++)&1))continue;
  int k=key[j];if(k>=0){int p=(c-k+A)%A;if(!p){ok=false;break;}s+=(mask>>p)&1;}j=(j+1)%q;}
  if(ok)best=max(best,s);
 }return best;
}
void selftest(){
 const uint32_t mask=(1u<<18)|(1u<<3)|(1u<<15)|(1u<<24)|(1u<<9);
 vector<vector<int>> toys={{1,0,2,0,15,18,0,9,3,0,2,5,6},{0,0,18,7,0,3,15,0,2,11,0,1},{18,0,0,9,5,7,0,6,3,1,2,0}};
 for(auto& c:toys){Solver s(c,3,mask);int best=-1;
  for(int a=0;a<A;a++)for(int b=0;b<A;b++)for(int d=0;d<A;d++){
   int x=s.eval<3>({0,1,2},{a,b,d}),y=brute(c,3,mask,{0,1,2},{a,b,d});
   if(x!=y||x!=s.direct({0,1,2},{a,b,d}))throw runtime_error("full-key toy mismatch");best=max(best,x);
  }if(s.block({0,1,2}).score!=best)throw runtime_error("toy optimum");
  Solver t(c,5,mask);for(int a=0;a<A;a++)for(int b=0;b<A;b++)if(t.eval<2>({1,4},{a,b})!=brute(c,5,mask,{1,4},{a,b}))throw runtime_error("partial-key toy mismatch");
 }
 Solver s(toys[0],4,mask);if(s.block({0,1,2,3}).score!=s.enumerate<4>({0,1,2,3}).score)throw runtime_error("pruned/unpruned mismatch");
 cout<<"selftest passed: three complete q3 key/mask spaces, three q5 partial-key spaces, q4 pruned/unpruned optimum\n";
}
int main(int argc,char** argv){
 try{
  if(argc==2&&string(argv[1])=="--selftest"){selftest();return 0;}
  if(argc!=5)throw runtime_error("usage: fhold_capacity input.txt period targetMask blockSize");
  ifstream f(argv[1]);string st;if(!(f>>st))throw runtime_error("input read");vector<int> c;for(char x:st)c.push_back(x<='9'?x-'0':x-'a'+10);
  int q=stoi(argv[2]),b=stoi(argv[4]);uint32_t mask=stoul(argv[3]);if(b<1||b>4)throw runtime_error("block size");Solver s(c,q,mask);
  int sum=0;cout<<"{\"q\":"<<q<<",\"mask\":"<<mask<<",\"blockSize\":"<<b<<",\"runes\":"<<c.size()<<",\"blocks\":[";
  for(int i=0;i<q;i+=b){vector<int> js;for(int j=i;j<min(i+b,q);j++)js.push_back(j);auto r=s.block(js);sum+=r.score;
   if(i)cout<<',';cout<<"{\"start\":"<<i<<",\"score\":"<<r.score<<",\"key\":[";for(size_t j=0;j<r.key.size();j++){if(j)cout<<',';cout<<r.key[j];}cout<<"]}";
  }cout<<"],\"bound\":"<<sum<<"}\n";
 }catch(const exception& e){cerr<<e.what()<<'\n';return 1;}
}
