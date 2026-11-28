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
using Ring=std::array<int,8>;
using Counts=std::array<int,29>;
static constexpr int NEG=-30000;
static int rot(int s,int k){k&=7;return ((s<<k)|(s>>(8-k)))&255;}
static int mod(int x){return (x%29+29)%29;}
static Ring key(const Ring& d){Ring k{};for(int j=1;j<8;++j)k[j]=mod(k[j-1]+d[j-1]);assert(mod(k[7]+d[7])==0);return k;}
static std::array<int,29> masks(const Ring& d){std::array<int,29> m{};for(int j=0;j<8;++j)m[d[j]]|=1<<j;return m;}
static std::vector<int> deltas(const std::vector<int>& c){std::vector<int> d(c.size());for(size_t i=1;i<c.size();++i)d[i]=mod(c[i]-c[i-1]);return d;}
static std::vector<int> emit(const std::vector<int>& p,const Ring& d,int phase=3,int offset=11){auto k=key(d);std::vector<int> c;for(int x:p){int y=mod(x+k[phase]+offset);phase=(phase+1)&7;if(!c.empty()&&c.back()==y){y=mod(x+k[phase]+offset);phase=(phase+1)&7;}c.push_back(y);}return c;}
static Counts scalar(const std::vector<int>& c,const std::vector<int>& d,const Ring& D){
 auto K=key(D);std::array<Counts,8>a{},b{};
 for(size_t i=0;i<c.size();++i){for(auto& row:b)row.fill(NEG);for(int j=0;j<8;++j){
  for(int skip=0;skip<2;++skip){if(skip?(i==0||d[i]!=D[j]):(i!=0&&d[i]==0))continue;
   int out=(j+1+skip)&7,p=mod(c[i]-K[(out+7)&7]);for(int s=0;s<29;++s)b[out][s]=std::max(b[out][s],a[j][s]+(s==p));
  }}a=b;
 }
 Counts res;res.fill(NEG);for(int j=0;j<8;++j)for(int s=0;s<29;++s)res[s]=std::max(res[s],a[j][s]);return res;
}
// Exact max-plus over all possible phase paths, independently for each target symbol.
// Relative phase r=(j-i) mod 8; normal transitions leave r unchanged.
#ifdef __AVX512BW__
static Counts simd(const std::vector<int>& c,const std::vector<int>& d,const Ring& D){
 auto K=key(D);auto M=masks(D);uint32_t reward[8][29];for(int j=0;j<8;++j)for(int v=0;v<29;++v)reward[j][v]=1u<<mod(v-K[j]);
 __m512i a[8];for(auto& v:a)v=_mm512_setzero_si512();const __m512i one=_mm512_set1_epi16(1),neg=_mm512_set1_epi16(NEG);
 int alive=255;
 for(size_t i=0;i<c.size();++i){
  const int off=i&7,x=d[i];int s=i?rot(M[x],-off):0;
  if(i&&x==0){
   alive=rot(alive&s,1);if(!alive){Counts res;res.fill(NEG);return res;}
   // Read all predecessor states before replacing any destination.
   __m512i b[8];for(int r=0;r<8;++r)b[(r+1)&7]=(s>>r&1)?a[r]:neg;for(int r=0;r<8;++r)a[r]=b[r];
  }else if(s){
   s&=alive;alive|=rot(s,1);
   if(s){
    // At least one absent redraw edge (all dense masks have a zero edge).
    // Descending order starting before a missing edge prevents in-place cascading.
    assert(s!=255);int t=__builtin_ctz(static_cast<unsigned>(255^s));
    for(int z=1;z<8;++z){int r=(t-z)&7;if(s>>r&1)a[(r+1)&7]=_mm512_max_epi16(a[(r+1)&7],a[r]);}
   }
  }
  for(int r=0;r<8;++r)a[r]=_mm512_mask_add_epi16(a[r],reward[(r+off)&7][c[i]],a[r],one);
 }
 __m512i v=neg;for(int r=0;r<8;++r)if(alive>>r&1)v=_mm512_max_epi16(v,a[r]);alignas(64) int16_t out[32];_mm512_store_si512(out,v);Counts res;for(int s=0;s<29;++s)res[s]=out[s];return res;
}
#else
static Counts simd(const std::vector<int>& c,const std::vector<int>& d,const Ring& D){return scalar(c,d,D);}
#endif
static int upper(Counts x){std::nth_element(x.begin(),x.begin()+1,x.end(),std::greater<int>());return x[0]+x[1];}
// Exact maximum for one selected symbol pair, with all phase paths.
static int pairmax(const std::vector<int>& c,const std::vector<int>& d,const Ring& D,int a,int b){
 auto K=key(D);auto M=masks(D);std::array<int,8> u{},v{};
 for(size_t i=0;i<c.size();++i){int x=d[i],s=i?M[x]:0;for(int j=0;j<8;++j){int p=mod(c[i]-K[(j+7)&7]),z=NEG;
  if(!i||x)z=u[(j+7)&7];if(s>>((j+6)&7)&1)z=std::max(z,u[(j+6)&7]);v[j]=z+(p==a||p==b);
 }u=v;}
 return *std::max_element(u.begin(),u.end());
}
struct Gap{int start,end;};
static std::vector<Gap> gaps(const std::vector<int>& d,int Z){
 std::vector<Gap> gs;int prev=-1;for(int i=1;i<(int)d.size();++i)if(!d[i]){if(prev>=0&&!(rot(Z,i-prev+1)&Z))gs.push_back({prev+1,i});prev=i;}
 std::sort(gs.begin(),gs.end(),[](Gap a,Gap b){return a.end-a.start<b.end-b.start;});return gs;
}
static bool independent(const std::vector<int>& d,const std::vector<Gap>& g,const Ring& D){
 auto M=masks(D);int Z=M[0],s0=rot(Z,2);for(auto q:g){int s=s0;for(int i=q.start;i<q.end&&s!=255;++i)s=rot(s,1)|rot(s&M[d[i]],2);if(!(s&Z))return false;}return true;
}
static bool canonical(int z){for(int i=1;i<8;++i)if(rot(z,i)<z)return false;return true;}
static std::vector<Ring> enumerate(int Z){
 std::vector<Ring> out;Ring D{};std::vector<int> f;for(int j=0;j<8;++j)if(!(Z>>j&1))f.push_back(j);
 if(f.empty()){out.push_back(D);return out;}
 std::function<void(int,int)> go=[&](int i,int sum){if(i+1==(int)f.size()){int v=mod(-sum);if(v){D[f[i]]=v;out.push_back(D);}return;}for(int v=1;v<29;++v){D[f[i]]=v;go(i+1,sum+v);}};go(0,0);return out;
}
static std::vector<int> load(const std::string& path){std::ifstream f(path);std::string line;std::vector<int> c;while(f>>line)for(char ch:line){int x=ch>='a'?ch-'a'+10:ch-'0';if(x<0||x>=29)throw std::runtime_error("invalid packed symbol");c.push_back(x);}return c;}
static uint32_t fnv(const std::vector<int>& c){uint32_t h=2166136261u;for(auto x:c)h=(h^x)*16777619u;return h;}
static void test(){
 std::mt19937 rng(0x33ccaa01);for(int t=0;t<256;++t){int Z=7+(rng()%120);if(__builtin_popcount((unsigned)Z)<3)Z=7;std::vector<int> f;for(int j=0;j<8;++j)if(!(Z>>j&1))f.push_back(j);if(f.size()==1)continue;Ring D{};do{int sum=0;for(size_t i=0;i+1<f.size();++i){D[f[i]]=1+rng()%28;sum+=D[f[i]];}if(f.size())D[f.back()]=mod(-sum);}while(f.size()&&!D[f.back()]);std::vector<int> p(100+(rng()%100));for(auto& x:p)x=rng()%29;auto c=emit(p,D,3,0);auto d=deltas(c);auto s=simd(c,d,D),r=scalar(c,d,D);if(s!=r)throw std::runtime_error("SIMD versus scalar mismatch");Counts hist{};for(int x:p)hist[x]++;for(int i=0;i<29;++i)if(s[i]<hist[i])throw std::runtime_error("planted truth excluded");}
}
int main(int argc,char** argv){
 if(argc<2)throw std::runtime_error("usage: dense packed-input [sampleLimit=0] [mask=0]");auto c=load(argv[1]);auto d=deltas(c);int sample=argc>2?std::stoi(argv[2]):0,only=argc>3?std::stoi(argv[3]):0;
 std::cout<<"N="<<c.size()<<" FNV="<<fnv(c)<<" threads="<<omp_get_max_threads()<<"\n";if(c.size()!=12956||fnv(c)!=4267951341u)throw std::runtime_error("original fixture mismatch");
 test();Ring old{19,4,1,0,28,2,4,0};auto exact=scalar(c,d,old),fast=simd(c,d,old);if(exact!=fast)throw std::runtime_error("original scalar mismatch");int pairbest=0;for(int a=0;a<29;++a)for(int b=a+1;b<29;++b)if(fast[a]+fast[b]>pairbest)pairbest=std::max(pairbest,pairmax(c,d,old,a,b));if(pairbest!=1184)throw std::runtime_error("previous exact pair bound mismatch");std::cout<<"Selftest passed, opposite-mask witness upper="<<upper(fast)<<" exact="<<pairbest<<"\n"<<std::flush;
 // Finite native floor from prior pinned ten length-matched Gibran/Shakespeare windows.
 constexpr int floor=2533;
 for(int Z=1;Z<=255;++Z){int nz=8-__builtin_popcount((unsigned)Z);if(nz>5||nz==1||!canonical(Z)||(only>0&&Z!=only)||(only==-1&&nz>2))continue;auto rings=enumerate(Z);auto g=gaps(d,Z);auto start=std::chrono::steady_clock::now();long long tested=0,ind=0,legal=0,above=0,exactAbove=0;int best=-1,largestExact=-1;Ring bestD{};int limit=sample?std::min(sample,(int)rings.size()):rings.size();
 #pragma omp parallel for schedule(dynamic,256) reduction(+:tested,ind,legal,above,exactAbove) reduction(max:largestExact)
 for(int i=0;i<limit;++i){auto D=rings[i];++tested;if(!independent(d,g,D))continue;++ind;auto res=simd(c,d,D);if(*std::max_element(res.begin(),res.end())<0)continue;++legal;int u=upper(res);if(u>=floor){++above;int e=0;for(int a=0;a<29;++a)for(int b=a+1;b<29;++b)if(res[a]+res[b]>=floor&&res[a]+res[b]>e)e=std::max(e,pairmax(c,d,D,a,b));largestExact=std::max(largestExact,e);if(e>=floor)++exactAbove;}
 #pragma omp critical
 {if(u>best){best=u;bestD=D;}}
 }
 double secs=std::chrono::duration<double>(std::chrono::steady_clock::now()-start).count();std::cout<<"Z="<<Z<<" nonzero="<<nz<<" rings="<<rings.size()<<" tested="<<tested<<" independent="<<ind<<" legal="<<legal<<" upper="<<best<<" exactCheckedMax="<<largestExact<<" upperAbove="<<above<<" exactAbove="<<exactAbove<<" seconds="<<secs<<" bestD=";for(int x:bestD)std::cout<<x<<",";std::cout<<"\n"<<std::flush;
 }
}
