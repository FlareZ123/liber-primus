// Exact all-contiguous-donor GP spelling-length alignment.
// Cost = original gap count + candidate gap count - 2 * shared gap count.
// No key, alphabet choice, word-value scoring or arbitrary donor permutation.
#include <algorithm>
#include <cassert>
#include <cstdint>
#include <cstdlib>
#include <iostream>
#include <limits>
#include <random>
#include <stdexcept>
#include <string>
#include <vector>
using namespace std;
using Len=vector<uint8_t>;
using Words=vector<Len>;
constexpr int16_t INF=30000;
struct Donor {string name; Words words;};
struct Scope {string name; vector<int> lengths;};
struct Target {int L,N;vector<int16_t> w;};
struct Hit {int cost=INF,end=-1,ties=0,eligible=0,within=0;};
struct Witness {int cost=INF,start=-1,end=-1;vector<int> lens;};
void check(bool b,const char* msg){if(!b)throw runtime_error(msg);}
Target target(const vector<int>& lengths){
 int L=0;for(int n:lengths){check(n>0,"zero length");L+=n;}
 check(L>0&&L<INF/2,"target size");Target t{L,int(lengths.size()),vector<int16_t>(L+1,1)};
 t.w[0]=t.w[L]=0;int x=0;for(int n:lengths){x+=n;if(x<L)t.w[x]=-1;}return t;
}
Target reverseTarget(Target t){reverse(t.w.begin(),t.w.end());return t;}
void step(const vector<int16_t>& dp,vector<int16_t>& ndp,const Len& ls,const Target& t,bool start){
 const int L=t.L;
 fill(ndp.begin(),ndp.end(),INF);
 for(uint8_t l:ls){
  for(int x=l;x<=L;x++)ndp[x]=min(ndp[x],dp[x-l]);
 }
 for(int x=1;x<=L;x++)if(ndp[x]<INF)ndp[x]+=t.w[x];
 ndp[0]=start?0:INF;
}
Hit scan(const Words& words,const Target& t,bool anyStart,int budget){
 vector<int16_t> dp(t.L+1,INF),ndp(t.L+1,INF);dp[0]=0;
 Hit h;int maxTotal=0;
 for(int j=0;j<int(words.size());j++){
  step(dp,ndp,words[j],t,anyStart);dp.swap(ndp);
  if(dp[t.L]<INF){
   int e=dp[t.L]+t.N-1;check(e>=0,"negative gap distance");
   h.eligible++;h.within+=(e<=budget);
   if(e<h.cost){h.cost=e;h.end=j+1;h.ties=1;}
   else if(e==h.cost)h.ties++;
  }
  if(!anyStart&&j+1>=t.L)break; // every word consumes >=1 rune
 }
 return h;
}
Witness recover(const Words& words,const Target& t,const Hit& h,bool anyStart){
 Witness z; if(h.end<0)return z;
 z.end=h.end;z.cost=h.cost;
 if(anyStart){
  Words back;for(int j=h.end-1;j>=0&&int(back.size())<t.L;j--)back.push_back(words[j]);
  Hit b=scan(back,reverseTarget(t),false,0);
  check(b.cost==h.cost,"reverse endpoint mismatch");
  z.start=h.end-b.end;
 }else z.start=0;
 const int n=z.end-z.start,L=t.L;
 vector<uint8_t> trace(size_t(n)*(L+1),0);
 vector<int16_t> dp(L+1,INF),ndp(L+1,INF);dp[0]=0;
 for(int j=0;j<n;j++){
  fill(ndp.begin(),ndp.end(),INF);
  for(uint8_t l:words[z.start+j])for(int x=l;x<=L;x++)if(dp[x-l]<INF&&dp[x-l]<ndp[x]){
   ndp[x]=dp[x-l];trace[size_t(j)*(L+1)+x]=l;
  }
  for(int x=1;x<=L;x++)if(ndp[x]<INF)ndp[x]+=t.w[x];
  dp.swap(ndp);
 }
 check(dp[L]+t.N-1==z.cost,"trace optimum mismatch");
 int x=L;z.lens.resize(n);
 for(int j=n-1;j>=0;j--){int l=trace[size_t(j)*(L+1)+x];check(l>0,"missing trace");z.lens[j]=l;x-=l;}
 check(x==0,"trace start");
 int cost=t.N-1;x=0;for(int l:z.lens){x+=l;cost+=t.w[x];}
 check(x==L&&cost==z.cost,"witness replay");
 return z;
}
// Independent direct combinatorial enumeration, not the DP recurrence.
void bruteWalk(const Words& d,const Target& t,int j,int x,int n,int matches,int& best){
 if(x==t.L){best=min(best,t.N-1+n-1-2*matches);return;}
 if(j==int(d.size()))return;
 for(int l:d[j])if(x+l<=t.L)bruteWalk(d,t,j+1,x+l,n+1,matches+(x+l<t.L&&t.w[x+l]<0),best);
}
int brute(const Words& d,const Target& t,bool anyStart){
 int best=INF;for(int i=0;i<int(d.size());i++){bruteWalk(d,t,i,0,0,0,best);if(!anyStart)break;}return best;
}
vector<int> fromGaps(const vector<bool>& b){
 vector<int> a;int old=0;for(int i=1;i<int(b.size());i++)if(b[i]){a.push_back(i-old);old=i;}check(old==int(b.size())-1,"endpoint");return a;
}
void quote(const string&s){cout<<'"';for(char c:s){if(c=='"'||c=='\\')cout<<'\\';cout<<c;}cout<<'"';}
void witnessJSON(const Witness& z,const string& name){
 if(z.start<0){cout<<"null";return;}cout<<"{\"donor\":";quote(name);cout<<",\"cost\":"<<z.cost<<",\"start\":"<<z.start<<",\"end\":"<<z.end<<",\"words\":"<<z.lens.size()<<",\"lengths\":[";
 for(int i=0;i<int(z.lens.size());i++){if(i)cout<<',';cout<<z.lens[i];}cout<<"]}";
}
void hitJSON(const Hit& h,const string& name){
 cout<<"{\"donor\":";quote(name);cout<<",\"cost\":";if(h.end<0)cout<<"null";else cout<<h.cost;cout<<",\"bestEnd\":"<<h.end<<",\"tiedEnds\":"<<h.ties<<",\"eligibleEnds\":"<<h.eligible<<",\"withinBudgetEnds\":"<<h.within<<"}";
}
int main(){
 try{
 ios::sync_with_stdio(false);cin.tie(nullptr);
 int D;cin>>D;cin.ignore(numeric_limits<streamsize>::max(),'\n');vector<Donor> ds(D);
 for(auto& d:ds){getline(cin,d.name);int n;cin>>n;d.words.resize(n);for(auto& w:d.words){int k;cin>>k;check(k>0,"empty word lattice");for(int j=0;j<k;j++){int l;cin>>l;check(l>0&&l<256,"word length range");w.push_back(uint8_t(l));}}cin.ignore(numeric_limits<streamsize>::max(),'\n');}
 int S;cin>>S;vector<Scope> ss(S);for(auto& s:ss){int n;cin>>s.name>>n;s.lengths.resize(n);for(int& l:s.lengths)cin>>l;}check(bool(cin),"input parse");
 int checks=0;mt19937 rng(0x18A1150);
 for(int n=1;n<=5;n++)for(int mask=0,limit=1;mask<(limit=(n==1?3:n==2?9:n==3?27:n==4?81:243));mask++){
  int v=mask;Words d(n);for(auto& w:d){int k=v%3;v/=3;w=k==0?Len{1}:k==1?Len{2}:Len{1,2};}
  for(int L=1;L<=7;L++)for(int b=0;b<(1<<(L-1));b++){
   vector<bool> bits(L+1);bits[L]=true;for(int x=1;x<L;x++)bits[x]=(b>>(x-1))&1;
   Target t=target(fromGaps(bits));for(bool any:{false,true}){Hit h=scan(d,t,any,L);check(h.cost==brute(d,t,any),"brute mismatch");if(h.end>=0){auto w=recover(d,t,h,any);check(w.cost==h.cost,"trace check");}checks++;}
  }
 }
 cout<<"{\"controls\":{\"exhaustiveToyChecks\":"<<checks<<"},\"plants\":[";
 bool comma=false;
 for(int di=0;di<D;di++){
  auto& d=ds[di];if(d.name!="Emerson"&&d.name!="Gibran"&&d.name!="Shakespeare"&&d.name!="Law I")continue;
  int n=256,start=100+int(rng()%(d.words.size()-n-200));vector<int> lens;
  for(int j=start;j<start+n;j++){const auto& a=d.words[j];lens.push_back(a[rng()%a.size()]);}
  Target t=target(lens);vector<bool> b(t.L+1);for(int x=1;x<t.L;x++)b[x]=(t.w[x]<0);b[t.L]=true;
  vector<int> yes,no;for(int x=1;x<t.L;x++)(b[x]?yes:no).push_back(x);
  shuffle(yes.begin(),yes.end(),rng);shuffle(no.begin(),no.end(),rng);
  for(int j=0;j<4;j++){b[yes[j]]=false;b[no[j]]=true;}
  Target corrupt=target(fromGaps(b));Hit h=scan(d.words,corrupt,true,8);Witness w=recover(d.words,corrupt,h,true);
  check(h.cost<=8,"planted donor lost");
  if(comma)cout<<',';comma=true;cout<<"{\"donor\":";quote(d.name);cout<<",\"trueStart\":"<<start<<",\"trueEnd\":"<<start+n<<",\"edits\":8,\"runes\":"<<corrupt.L<<",\"best\":";witnessJSON(w,d.name);cout<<",\"tiedEnds\":"<<h.ties<<",\"withinBudgetEnds\":"<<h.within<<",\"exactLocation\":"<<(w.start==start&&w.end==start+n?"true":"false")<<"}";
 }
 cout<<"],\"scopes\":[";
 for(int si=0;si<S;si++){
  const Scope& s=ss[si];Target t=target(s.lengths);int budget=(t.N-1)/10;vector<Hit> hits;int best=-1,within=0;
  cerr<<"Scan "<<s.name<<" L="<<t.L<<" N="<<t.N<<'\n';
  for(int di=0;di<D;di++){
   Hit h=scan(ds[di].words,t,true,budget);hits.push_back(h);within+=h.within;
   if(h.end>=0&&(best<0||h.cost<hits[best].cost))best=di;
  }
  if(si)cout<<',';cout<<"{\"name\":";quote(s.name);cout<<",\"runes\":"<<t.L<<",\"groups\":"<<t.N<<",\"budget\":"<<budget<<",\"withinBudget\":"<<within<<",\"donors\":[";
  for(int di=0;di<D;di++){if(di)cout<<',';hitJSON(hits[di],ds[di].name);}
  cout<<"],\"best\":";
  if(best<0)cout<<"null";else witnessJSON(recover(ds[best].words,t,hits[best],true),ds[best].name);
  cout<<",\"holdout\":";
  if(si==0||s.name=="chapter7"){
   int n=2*t.N/3;vector<int> p(s.lengths.begin(),s.lengths.begin()+n),q(s.lengths.begin()+n,s.lengths.end());
   Target train=target(p),held=target(q);vector<Hit> ph;int winner=-1;
   for(int di=0;di<D;di++){ph.push_back(scan(ds[di].words,train,true,(train.N-1)/10));if(ph[di].end>=0&&(winner<0||ph[di].cost<ph[winner].cost))winner=di;}
   check(winner>=0,"no prefix hit");auto& d=ds[winner];const auto& h=ph[winner];auto a=recover(d.words,train,h,true);
   Words tail(d.words.begin()+a.end,d.words.end());Hit hh=scan(tail,held,false,(held.N-1)/10);auto b=recover(tail,held,hh,false);
   if(b.start>=0){b.start+=a.end;b.end+=a.end;}
   cout<<"{\"train\":";witnessJSON(a,d.name);cout<<",\"trainGroups\":"<<train.N<<",\"trainTiedEnds\":"<<h.ties<<",\"heldGroups\":"<<held.N<<",\"held\":";witnessJSON(b,d.name);cout<<"}";
  }else cout<<"null";cout<<"}";
 }
 cout<<"]}\n";
 }catch(const exception& e){cerr<<"ERROR: "<<e.what()<<'\n';return 1;}return 0;
}
