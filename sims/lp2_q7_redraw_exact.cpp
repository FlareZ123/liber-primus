// C++17/OpenMP; exact all-key feasibility and unigram likelihood, followed by
// fixed top-256 trigram training/continuation. Run with source fixture files.
#include <array>
#include <algorithm>
#include <cassert>
#include <chrono>
#include <cmath>
#include <cstdint>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <limits>
#include <queue>
#include <random>
#include <string>
#include <vector>
#ifdef _OPENMP
#include <omp.h>
#endif
using namespace std;
constexpr unsigned MASK=127;
constexpr double REDRAW=.8, LOGR=3.367295829986474;
constexpr int Q=7,R=29,A=30,TOP=256;
using Key=array<int,Q>;
unsigned rot1(unsigned x){return ((x<<1)|(x>>6))&MASK;}
unsigned rot2(unsigned x){return ((x<<2)|(x>>5))&MASK;}
unsigned ror1(unsigned x){return ((x>>1)|(x<<6))&MASK;}
int mod(int x){return (x+29)%29;}
struct Obs{int c,prev,delta;};
struct Masks{array<unsigned,R> blocked{},diff{};};
Masks build(const Key&k){Masks m;for(int j=0;j<Q;j++){m.blocked[k[j]]|=1u<<j;m.diff[mod(k[(j+1)%Q]-k[j])]|=1u<<j;}return m;}
int feasible(const vector<Obs>&obs,int end,const Masks&m){unsigned s=MASK;for(int i=0;i<end;i++){auto[c,b,d]=obs[i];unsigned old=s;s=rot1(old&~m.blocked[c]);if(!c)s|=old;if(b>=0)s|=rot2(old & m.diff[d] & ~(m.blocked[b]|ror1(m.blocked[c])));if(!s)return i;}return end;}
vector<int> parse(const string&t){vector<int>v;for(char x:t){int c=x<='9'?x-'0':x-'a'+10;if(c<0||c>=R)throw runtime_error("invalid rune");v.push_back(c);}return v;}
string compact(const vector<int>&v){string s;for(int x:v)s+=x<10?char('0'+x):char('a'+x-10);return s;}
vector<Obs> observe(const vector<int>&v){vector<Obs>obs;int prev=-1;for(int c:v){obs.push_back({c,prev,prev<0?0:mod(c-prev)});prev=c;}return obs;}
Key canonical(Key k){Key best=k;for(int i=1;i<Q;i++){rotate(k.begin(),k.begin()+1,k.end());best=min(best,k);}return best;}
bool iscanonical(const Key&k){for(int i=1;i<Q;i++)if(k[i]==k[0]){for(int j=1;j<Q;j++){int d=k[(i+j)%Q]-k[j];if(d<0)return false;if(d>0)break;}}return true;}
struct LM{
 array<double,R> f{};
 array<double,A*A*R> lm{};
 LM(const vector<vector<int>>&parts){array<int,R> uni{};array<int,A*R>bi{};array<int,A*A*R>tri{};array<int,A>bs{};array<int,A*A>ts{};int N=0;for(auto&p:parts){int a=R,b=R;for(int x:p){N++;uni[x]++;bi[b*R+x]++;bs[b]++;tri[(a*A+b)*R+x]++;ts[a*A+b]++;a=b;b=x;}}for(int p=0;p<R;p++)f[p]=(uni[p]+.5)/(N+.5*R);for(int a=0;a<A;a++)for(int b=0;b<A;b++)for(int p=0;p<R;p++){double v=(bi[b*R+p]+20*f[p])/(bs[b]+20);lm[(a*A+b)*R+p]=log((tri[(a*A+b)*R+p]+12*v)/(ts[a*A+b]+12));}}
};
// Exact sum-product under iid plaintext and hidden redraw choices.
// Scaling every 64 positions avoids underflow; all initial phases uniform.
double marginal(const vector<Obs>&obs,int end,const Key&k,const LM&lm){double a[Q],b[Q];for(double&v:a)v=1.0/Q;double ll=0;double w[Q][R],r[Q][R];int diff[Q];for(int j=0;j<Q;j++){diff[j]=mod(k[(j+1)%Q]-k[j]);for(int c=0;c<R;c++){int p=mod(c-k[j]);w[j][c]=p?lm.f[p]:0;r[j][c]=REDRAW*w[j][c];}}
 for(int i=0;i<end;i++){auto[c,prev,d]=obs[i];for(int j=0;j<Q;j++)b[j]=c==0?a[j]*lm.f[0]:0;for(int j=0;j<Q;j++){int j1=(j+1)%Q,j2=(j+2)%Q;b[j1]+=a[j]*w[j][c]*(c==prev?1-REDRAW:1);if(prev>=0&&d==diff[j])b[j2]+=a[j]*r[j][prev];}copy(b,b+Q,a);if((i&63)==63||i==end-1){double s=0;for(double v:a)s+=v;if(!(s>0))return -numeric_limits<double>::infinity();ll+=log(s);for(double&v:a)v/=s;}}
 return ll;}
struct Candidate{double score;Key key;bool operator<(const Candidate&o)const{return score>o.score;}};
using Heap=priority_queue<Candidate>;
void retain(Heap&h,Candidate c){if(h.size()<TOP)h.push(c);else if(c.score>h.top().score){h.pop();h.push(c);}}
struct Stats{uint64_t tested=0,legal=0,steps=0;Heap best;};
void searchPrefix(const vector<Obs>&obs,int fit,const LM&lm,Key&k,int n,Stats&stat){if(n==Q){if(!iscanonical(k))return;stat.tested++;int z=feasible(obs,fit,build(k));stat.steps+=z+1;if(z!=fit)return;stat.legal++;double score=marginal(obs,fit,k,lm);retain(stat.best,{score,k});return;}for(int v=k[0];v<R;v++){k[n]=v;searchPrefix(obs,fit,lm,k,n+1,stat);}}
struct Step{int from=-1,p=-1,n=-1;};
struct Decoded{double score=-numeric_limits<double>::infinity();int state=-1,start=-1;vector<int>p,consumes;};
// Exact trigram Viterbi over phase and two previous plaintext symbols.
Decoded decode(const vector<Obs>&obs,int begin,int end,const Key&k,const LM&lm,int initial=-1,bool trace=false){constexpr int S=Q*A*A;const double neg=-numeric_limits<double>::infinity();vector<double>cur(S,neg),next(S,neg);vector<int>active,newactive;vector<vector<Step>>history;auto idx=[](int j,int a,int b){return (j*A+a)*A+b;};if(initial<0){for(int j=0;j<Q;j++){int z=idx(j,R,R);cur[z]=-log(Q);active.push_back(z);}}else{cur[initial]=0;active.push_back(initial);}
 for(int i=begin;i<end;i++){auto[c,prev,d]=obs[i];if(trace)history.emplace_back(S);newactive.clear();auto add=[&](int to,double sc,int from,int p,int n){if(next[to]==neg)newactive.push_back(to);if(sc>next[to]){next[to]=sc;if(trace)history.back()[to]={from,p,n};}};for(int z:active){int b=z%A,a=z/A%A,j=z/(A*A);double base=cur[z];int h=(a*A+b)*R,j1=(j+1)%Q,j2=(j+2)%Q;if(!c)add(idx(j,b,0),base+lm.lm[h],z,0,0);int p=mod(c-k[j]);if(p)add(idx(j1,b,p),base+lm.lm[h+p]+(c==prev?log(1-REDRAW):0),z,p,1);if(prev>=0&&d==mod(k[j1]-k[j])){p=mod(prev-k[j]);if(p)add(idx(j2,b,p),base+lm.lm[h+p]+log(REDRAW),z,p,2);}}if(newactive.empty())return {};for(int z:active)cur[z]=neg;cur.swap(next);active.swap(newactive);}
 int best=*max_element(active.begin(),active.end(),[&](int a,int b){return cur[a]<cur[b];});Decoded out;out.score=cur[best];out.state=best;if(trace){int z=best;for(int i=end-begin-1;i>=0;i--){Step x=history[i][z];assert(x.from>=0);out.p.push_back(x.p);out.consumes.push_back(x.n);z=x.from;}out.start=z;reverse(out.p.begin(),out.p.end());reverse(out.consumes.begin(),out.consumes.end());int j=z/(A*A);for(int i=begin;i<end;i++){int p=out.p[i-begin],n=out.consumes[i-begin],c=obs[i].c,prev=obs[i].prev;if(!n){assert(p==0&&c==0);}else{assert(p!=0);int a=mod(p+k[j]);j=(j+1)%Q;if(n==2){assert(a==prev);a=mod(p+k[j]);j=(j+1)%Q;}assert(a==c);}}assert(j==best/(A*A));}return out;}
vector<int> plant(const vector<int>&p,const Key&k,uint32_t seed){mt19937 rng(seed);int j=rng()%Q,prev=-1;vector<int>c;for(int x:p){if(!x){c.push_back(0);prev=0;continue;}int y=mod(x+k[j]);j=(j+1)%Q;if(y==prev&&rng()%5!=0){y=mod(x+k[j]);j=(j+1)%Q;}c.push_back(y);prev=y;}return c;}
int main(int argc,char**argv){if(argc<4){cerr<<"usage: original.txt native.txt mode(original|control|sample) [max_prefixes]\n";return 1;}string mode=argv[3];bool control=mode=="control";ifstream f(argv[1]),n(argv[2]);string s;f>>s;vector<int>source=parse(s);assert(source.size()==1729);vector<vector<int>>parts;vector<int>truth;string name;while(n>>name>>s){auto p=parse(s);if(control&&(name=="0_koan_1"||name=="0_loss_of_divinity"||name=="0_warning"||name=="p57_parable"))truth.insert(truth.end(),p.begin(),p.end());else if(name!="p56_an_end"&&name!="p57_parable")parts.push_back(p);}LM lm(parts);Key actual{17,3,24,7,13,2,11};actual=canonical(actual);if(control){assert(truth.size()>=1729);truth.resize(1729);source=plant(truth,actual,3301);}auto obs=observe(source);int fit=1059;cout<<setprecision(12)<<"mode="<<mode<<" runes="<<source.size()<<" fit="<<fit<<" holdout="<<source.size()-fit<<"\n";if(control){cout<<"true=";for(int v:actual)cout<<v<<",";cout<<" score="<<marginal(obs,fit,actual,lm)<<" feasible="<<feasible(obs,fit,build(actual))<<"\n";auto z=decode(obs,0,obs.size(),actual,lm,-1,true);int hits=0;for(size_t i=0;i<truth.size();i++)hits+=z.p[i]==truth[i];cout<<"oracle Viterbi accuracy="<<hits<<"/"<<truth.size()<<"\n";}
 vector<array<int,2>>prefixes;for(int a=0;a<R;a++)for(int b=a;b<R;b++)prefixes.push_back({a,b});if(argc>4)prefixes.resize(min((size_t)stoi(argv[4]),prefixes.size()));auto start=chrono::steady_clock::now();Stats all;
 #pragma omp parallel for schedule(dynamic,1)
 for(int i=0;i<(int)prefixes.size();i++){Key k{};k[0]=prefixes[i][0];k[1]=prefixes[i][1];Stats local;searchPrefix(obs,fit,lm,k,2,local);
 #pragma omp critical
 {all.tested+=local.tested;all.legal+=local.legal;all.steps+=local.steps;while(!local.best.empty()){retain(all.best,local.best.top());local.best.pop();}cout<<"prefix "<<k[0]<<","<<k[1]<<" tested="<<all.tested<<" legal="<<all.legal<<" bestfloor="<<(all.best.empty()?-INFINITY:all.best.top().score)<<" elapsed="<<chrono::duration<double>(chrono::steady_clock::now()-start).count()<<"\n";cout.flush();}}
 vector<Candidate>candidates;while(!all.best.empty()){candidates.push_back(all.best.top());all.best.pop();}sort(candidates.begin(),candidates.end(),[](auto&a,auto&b){return a.score>b.score;});cout<<"TOTAL tested="<<all.tested<<" legal="<<all.legal<<" steps="<<all.steps<<" candidates="<<candidates.size()<<"\n";double best=-INFINITY;Key winner{};int rank=0;for(int i=0;i<(int)candidates.size();i++){auto&v=candidates[i];auto z=decode(obs,0,fit,v.key,lm);if(z.score>best){best=z.score;winner=v.key;rank=i+1;}if(i<5||(v.key==actual&&control)){cout<<"candidate "<<i+1<<" key=";for(int x:v.key)cout<<x<<",";cout<<" uni="<<v.score<<" tri="<<z.score<<"\n";}}
 if(isfinite(best)){auto a=decode(obs,0,fit,winner,lm,-1,true),b=decode(obs,fit,obs.size(),winner,lm,a.state,true);cout<<"WINNER rank="<<rank<<" key=";for(int v:winner)cout<<v<<",";cout<<" trainLR/rune="<<a.score/fit+LOGR<<" holdLR/rune="<<b.score/(obs.size()-fit)+LOGR<<"\n";cout<<"fit_plain="<<compact(a.p)<<"\n"<<"hold_plain="<<compact(b.p)<<"\n";if(control){int tr=0,ho=0;for(int i=0;i<fit;i++)tr+=a.p[i]==truth[i];for(int i=fit;i<(int)truth.size()&&!b.p.empty();i++)ho+=b.p[i-fit]==truth[i];cout<<"control exactkey="<<(winner==actual)<<" fit="<<tr<<"/"<<fit<<" hold="<<ho<<"/"<<truth.size()-fit<<"\n";}}
 cout<<"DONE seconds="<<chrono::duration<double>(chrono::steady_clock::now()-start).count()<<"\n";
}
