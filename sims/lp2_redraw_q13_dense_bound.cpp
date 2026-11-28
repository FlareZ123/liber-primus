// Exact all-key concentration exclusion for dense q13 zero masks.
// Original strict mandatory one-redraw model, continuous phase, no F holds.
#include <algorithm>
#include <array>
#include <cassert>
#include <chrono>
#include <cstdint>
#include <fstream>
#include <functional>
#include <immintrin.h>
#include <iostream>
#include <numeric>
#include <random>
#include <string>
#include <vector>
#include <omp.h>
static constexpr int Q=13, ALL=(1<<Q)-1, NEG=-30000;
using Ring=std::array<int,Q>;using Counts=std::array<int,29>;
static int rot(int s,int k){k=(k+Q)%Q;return ((s<<k)|(s>>(Q-k)))&ALL;}
static int mod(int x){return (x%29+29)%29;}
static Ring key(const Ring& d){Ring k{};for(int j=1;j<Q;++j)k[j]=mod(k[j-1]+d[j-1]);assert(mod(k[Q-1]+d[Q-1])==0);return k;}
static std::array<int,29> masks(const Ring& d){std::array<int,29> m{};for(int j=0;j<Q;++j)m[d[j]]|=1<<j;return m;}
static std::vector<int> deltas(const std::vector<int>& c){std::vector<int> d(c.size());for(size_t i=1;i<c.size();++i)d[i]=mod(c[i]-c[i-1]);return d;}
static std::vector<int> emit(const std::vector<int>& p,const Ring& d,int phase=3,int offset=11){auto k=key(d);std::vector<int> c;for(int x:p){int y=mod(x+k[phase]+offset);phase=(phase+1)%Q;if(!c.empty()&&c.back()==y){y=mod(x+k[phase]+offset);phase=(phase+1)%Q;}c.push_back(y);}return c;}
static Counts scalar(const std::vector<int>& c,const std::vector<int>& d,const Ring& D){
 auto K=key(D);std::array<Counts,Q>a{},b{};
 for(size_t i=0;i<c.size();++i){for(auto& row:b)row.fill(NEG);for(int j=0;j<Q;++j){for(int skip=0;skip<2;++skip){if(skip?(i==0||d[i]!=D[j]):(i!=0&&d[i]==0))continue;int out=(j+1+skip)%Q,p=mod(c[i]-K[(out+Q-1)%Q]);for(int s=0;s<29;++s)b[out][s]=std::max(b[out][s],a[j][s]+(s==p));}}a=b;}
 Counts res;res.fill(NEG);for(int j=0;j<Q;++j)for(int s=0;s<29;++s)res[s]=std::max(res[s],a[j][s]);return res;
}
#ifdef __AVX512BW__
static Counts simd(const std::vector<int>& c,const std::vector<int>& d,const Ring& D){
 auto K=key(D);auto M=masks(D);uint32_t reward[Q][29];for(int j=0;j<Q;++j)for(int v=0;v<29;++v)reward[j][v]=1u<<mod(v-K[j]);
 __m512i a[Q];for(auto& v:a)v=_mm512_setzero_si512();const __m512i one=_mm512_set1_epi16(1),neg=_mm512_set1_epi16(NEG);int alive=ALL;
 for(size_t i=0;i<c.size();++i){const int off=i%Q,x=d[i];int s=i?rot(M[x],-off):0;
  if(i&&x==0){alive=rot(alive&s,1);if(!alive){Counts res;res.fill(NEG);return res;}__m512i b[Q];for(int r=0;r<Q;++r)b[(r+1)%Q]=(s>>r&1)?a[r]:neg;for(int r=0;r<Q;++r)a[r]=b[r];}
  else if(s){s&=alive;alive|=rot(s,1);if(s){assert(s!=ALL);int t=__builtin_ctz(static_cast<unsigned>(ALL^s));for(int z=1;z<Q;++z){int r=(t-z+Q)%Q;if(s>>r&1)a[(r+1)%Q]=_mm512_max_epi16(a[(r+1)%Q],a[r]);}}}
  for(int r=0;r<Q;++r)a[r]=_mm512_mask_add_epi16(a[r],reward[(r+off)%Q][c[i]],a[r],one);
 }
 __m512i v=neg;for(int r=0;r<Q;++r)if(alive>>r&1)v=_mm512_max_epi16(v,a[r]);alignas(64) int16_t out[32];_mm512_store_si512(out,v);Counts res;for(int s=0;s<29;++s)res[s]=out[s];return res;
}
#else
static Counts simd(const std::vector<int>& c,const std::vector<int>& d,const Ring& D){return scalar(c,d,D);}
#endif
static int upper(Counts x){std::nth_element(x.begin(),x.begin()+1,x.end(),std::greater<int>());return x[0]+x[1];}
struct Gap{int start,end;};
static std::vector<Gap> gaps(const std::vector<int>& d,int Z,bool onlyNecessary){std::vector<Gap> gs;int prev=-1;for(int i=1;i<(int)d.size();++i)if(!d[i]){if(prev>=0&&(!onlyNecessary||!(rot(Z,(i-prev+1)%Q)&Z)))gs.push_back({prev+1,i});prev=i;}if(onlyNecessary)std::sort(gs.begin(),gs.end(),[](Gap a,Gap b){return a.end-a.start<b.end-b.start;});return gs;}
static int span(const std::vector<int>& d,Gap g,const std::array<int,29>& M,int s){for(int i=g.start;i<g.end&&s!=ALL;++i)s=rot(s,1)|rot(s&M[d[i]],2);return s;}
static bool independent(const std::vector<int>& d,const std::vector<Gap>& g,const std::array<int,29>& M){int Z=M[0],s0=rot(Z,2);for(auto v:g)if(!(span(d,v,M,s0)&Z))return false;return true;}
static bool connected(const std::vector<int>& d,const std::vector<Gap>& g,const std::array<int,29>& M){int Z=M[0],s=rot(Z,2);for(auto v:g){s=rot(span(d,v,M,s)&Z,2);if(!s)return false;}return true;}
static bool canonical(int z){for(int i=1;i<Q;++i)if(rot(z,i)<z)return false;return true;}
static std::vector<Ring> enumerate(int Z){std::vector<Ring> out;Ring D{};std::vector<int> f;for(int j=0;j<Q;++j)if(!(Z>>j&1))f.push_back(j);if(f.empty()){out.push_back(D);return out;}std::function<void(int,int)> go=[&](int i,int sum){if(i+1==(int)f.size()){int v=mod(-sum);if(v){D[f[i]]=v;out.push_back(D);}return;}for(int v=1;v<29;++v){D[f[i]]=v;go(i+1,sum+v);}};go(0,0);return out;}
static std::vector<int> load(const std::string& path){std::ifstream f(path);std::string line;std::vector<int> c;while(f>>line)for(char ch:line){int x=ch>='a'?ch-'a'+10:ch-'0';if(x<0||x>=29)throw std::runtime_error("invalid packed symbol");c.push_back(x);}return c;}
static uint32_t fnv(const std::vector<int>& c){uint32_t h=2166136261u;for(auto x:c)h=(h^x)*16777619u;return h;}
static void test(){std::mt19937 rng(0x33ccaa13);int cases=0;for(int t=0;t<256;++t){int Z=1+rng()%ALL;std::vector<int> f;for(int j=0;j<Q;++j)if(!(Z>>j&1))f.push_back(j);if(f.size()==1)continue;Ring D{};do{int sum=0;for(size_t i=0;i+1<f.size();++i){D[f[i]]=1+rng()%28;sum+=D[f[i]];}if(f.size())D[f.back()]=mod(-sum);}while(f.size()&&!D[f.back()]);std::vector<int> p(100+(rng()%100));for(auto& x:p)x=rng()%29;auto c=emit(p,D,3,0);auto d=deltas(c);auto s=simd(c,d,D),r=scalar(c,d,D);if(s!=r)throw std::runtime_error("SIMD versus scalar mismatch");Counts hist{};for(int x:p)hist[x]++;for(int i=0;i<29;++i)if(s[i]<hist[i])throw std::runtime_error("planted truth excluded");auto M=masks(D);if(!independent(d,gaps(d,Z,true),M)||!connected(d,gaps(d,Z,false),M))throw std::runtime_error("planted feasibility excluded");++cases;}std::cout<<"Selftest passed, cases="<<cases<<"\n"<<std::flush;}
int main(int argc,char** argv){if(argc<2)throw std::runtime_error("usage: dense packed-input [max_nonzero=5] [min_nonzero=0] [one_mask=0]");auto c=load(argv[1]);auto d=deltas(c);int maxnz=argc>2?std::stoi(argv[2]):5,minnz=argc>3?std::stoi(argv[3]):0,only=argc>4?std::stoi(argv[4]):0;std::cout<<"N="<<c.size()<<" FNV="<<fnv(c)<<" threads="<<omp_get_max_threads()<<"\n";if(c.size()!=12956||fnv(c)!=4267951341u)throw std::runtime_error("original fixture mismatch");test();constexpr int floor=2533;
 for(int Z=1;Z<=ALL;++Z){int nz=Q-__builtin_popcount((unsigned)Z);if(nz>maxnz||nz<minnz||nz==1||!canonical(Z)||(only&&Z!=only))continue;auto rings=enumerate(Z);auto g=gaps(d,Z,true),cg=gaps(d,Z,false);auto start=std::chrono::steady_clock::now();long long tested=0,ind=0,legal=0,above=0;int best=-1;Ring bestD{};
 #pragma omp parallel for schedule(dynamic,256) reduction(+:tested,ind,legal,above)
 for(size_t i=0;i<rings.size();++i){auto D=rings[i];++tested;auto M=masks(D);if(!independent(d,g,M))continue;++ind;if(!connected(d,cg,M))continue;++legal;auto res=simd(c,d,D);if(*std::max_element(res.begin(),res.end())<0)throw std::runtime_error("connected vs max-plus discrepancy");int u=upper(res);if(u>=floor)++above;
 #pragma omp critical
 {if(u>best){best=u;bestD=D;}}
 }
 double secs=std::chrono::duration<double>(std::chrono::steady_clock::now()-start).count();std::cout<<"Z="<<Z<<" nonzero="<<nz<<" rings="<<rings.size()<<" tested="<<tested<<" independent="<<ind<<" legal="<<legal<<" upper="<<best<<" upperAbove="<<above<<" seconds="<<secs<<" bestD=";for(int x:bestD)std::cout<<x<<",";std::cout<<"\n"<<std::flush;}}
