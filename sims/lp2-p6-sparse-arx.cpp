// Exact sparse ARX inverse over GF(29): all nonzero-last autoregressive coefficients;
// arbitrary constant and H/L input taps at lags 0..d. SIMD lanes carry linear responses.
// stdin: 256 pairs of literal digit indices, followed by 57 physical-relative position/key pairs.
#include <immintrin.h>
#include <array>
#include <vector>
#include <cstdio>
#include <cstdint>
#include <algorithm>
#include <cstdlib>
#include <omp.h>
using V=__m256i;
static inline V spl(int x){return _mm256_set1_epi16(x);}
static inline V add(V a,V b){return _mm256_add_epi16(a,b);}
static inline V mul(V a,V b){return _mm256_mullo_epi16(a,b);}
static inline V mod(V x){return _mm256_sub_epi16(x,mul(_mm256_mulhi_epu16(x,spl(2260)),spl(29)));}
static inline int m(int x){return (x%29+29)%29;}
int inverses[29];
struct Obs{int t,k;};
struct Local{V force;int x[6],y;};
struct Step{int t,k;bool left;};
std::vector<Obs> original;
int grid[256][2];
template<int D> struct Engine{
 static constexpr int B=2*(D+1)+1;
 std::vector<Obs> obs;std::vector<Local> locals;std::vector<Step> steps;
 V f[256];V seed[D];int anchor;bool skip;
 Engine(bool s):skip(s){
  obs=original;for(auto& r:obs)if(s)r.t-=int(r.t>1570)+int(r.t>2745)+int(r.t>3049);
  for(int t=0;t<256;t++){alignas(32) uint16_t row[16]={};row[0]=1;for(int j=0;j<=D;j++){row[1+2*j]=grid[(t-j+256)%256][0];row[2+2*j]=grid[(t-j+256)%256][1];}f[t]=_mm256_load_si256((V*)row);}
  int known[3109];std::fill(known,known+3109,-1);for(auto r:obs)known[r.t]=r.k;
  auto force=[&](int t){return f[(t+7307)&255];};
  for(auto r:obs){if(r.t<D)continue;Local l{};l.force=force(r.t);l.y=r.k;bool ok=true;for(int j=0;j<D;j++){l.x[j]=known[r.t-j-1];ok&=l.x[j]>=0;}if(ok)locals.push_back(l);}
  anchor=1922-int(s);for(int j=0;j<D;j++){if(known[anchor+j]<0)std::abort();alignas(32)uint16_t row[16]={};row[B]=known[anchor+j];seed[j]=_mm256_load_si256((V*)row);}
  std::vector<Obs> left,right;for(auto r:obs){if(r.t<anchor)left.push_back(r);if(r.t>=anchor+D)right.push_back(r);}std::reverse(left.begin(),left.end());
  size_t i=0,j=0;int lp=anchor,rp=anchor+D-1;
  while(i<left.size()||j<right.size()){if(i<left.size()&&(j==right.size()||lp-left[i].t<=right[j].t-rp)){steps.push_back({left[i].t,left[i].k,true});lp=left[i++].t;}else{steps.push_back({right[j].t,right[j].k,false});rp=right[j++].t;}}
 }
 struct System{
  V rows[B];unsigned have=0;int rank=0;
  bool insert(V v,int target){
   alignas(32)uint16_t q[16];_mm256_store_si256((V*)q,v);q[B]=m(target-q[B]);v=_mm256_load_si256((V*)q);
   const unsigned cmask=(1u<<(2*B))-1;
   while(true){unsigned nonzero=(~unsigned(_mm256_movemask_epi8(_mm256_cmpeq_epi16(v,spl(0)))))&cmask;
    if(!nonzero){_mm256_store_si256((V*)q,v);return q[B]==0;}
    int i=__builtin_ctz(nonzero)/2;_mm256_store_si256((V*)q,v);int c=q[i];
    if(!(have&(1u<<i))){rows[i]=mod(mul(v,spl(inverses[c])));have|=1u<<i;rank++;return true;}
    v=mod(add(v,mul(rows[i],spl(29-c))));
   }
  }
  void print()const{int z[B]={};alignas(32)uint16_t q[16];for(int i=B-1;i>=0;i--)if(have&(1u<<i)){_mm256_store_si256((V*)q,rows[i]);int r=q[B];for(int j=i+1;j<B;j++)r-=q[j]*z[j];z[i]=m(r);}printf("rank=%d taps",rank);for(int x:z)printf(" %d",x);puts("");}
 };
 bool test(const int a[D],int &stage,System& sys){
  for(const auto& l:locals){int y=l.y;for(int j=0;j<D;j++)y-=a[j]*l.x[j];if(!sys.insert(l.force,m(y)))return false;}
  stage=1;
  V ac[D],bc[D];int ia=inverses[a[D-1]];for(int j=0;j<D;j++)ac[j]=spl(a[j]);for(int j=0;j<D-1;j++)bc[j]=spl(m(-a[D-2-j]*ia));bc[D-1]=spl(ia);V neg=spl(29-ia);
  V l[D],r[D];for(int j=0;j<D;j++)l[j]=r[j]=seed[j];int lp=anchor,rp=anchor+D-1;
  for(auto q:steps){V v;
   if(q.left){while(lp>q.t){V z=mul(f[(lp+D-1+7307)&255],neg);for(int j=0;j<D;j++)z=add(z,mul(bc[j],l[j]));for(int j=D-1;j>0;j--)l[j]=l[j-1];l[0]=mod(z);lp--;}v=l[0];}
   else{while(rp<q.t){V z=f[(rp+1+7307)&255];for(int j=0;j<D;j++)z=add(z,mul(ac[j],r[D-1-j]));for(int j=0;j<D-1;j++)r[j]=r[j+1];r[D-1]=mod(z);rp++;}v=r[D-1];}
   if(!sys.insert(v,q.k))return false;
   stage++;
  }
  return true;
 }
 void run(int limit){
  uint64_t count=28;for(int j=1;j<D;j++)count*=29;uint64_t tested=0,fit=0,localpass=0,fullrank=0;
  if(limit>0&&uint64_t(limit)<count)count=limit;
  #pragma omp parallel for schedule(static) reduction(+:tested,fit,localpass,fullrank)
  for(uint64_t n=0;n<count;n++){
   uint64_t k=n;int a[D];a[D-1]=k%28+1;k/=28;for(int j=0;j<D-1;j++){a[j]=k%29;k/=29;}
   int stage=0;System sys;bool ok=test(a,stage,sys);tested++;localpass+=stage>0;fullrank+=sys.rank==B;
   if(ok){fit++;
    #pragma omp critical
    {printf("FIT d=%d skip=%d a",D,skip);for(int x:a)printf(" %d",x);printf(" ");sys.print();}}
  }
  printf("d=%d skip=%d local=%zu tested=%llu localpass=%llu fullrank=%llu fit=%llu\n",D,skip,locals.size(),(unsigned long long)tested,(unsigned long long)localpass,(unsigned long long)fullrank,(unsigned long long)fit);fflush(stdout);
 }
};
int main(int argc,char**argv){int d=atoi(argv[1]),skip=atoi(argv[2]),limit=argc>3?atoi(argv[3]):0;for(int i=1;i<29;i++)for(int j=1;j<29;j++)if(i*j%29==1)inverses[i]=j;for(int i=0;i<256;i++){if(scanf("%d%d",&grid[i][0],&grid[i][1])!=2)return 2;grid[i][0]%=29;grid[i][1]%=29;}int t,k;while(scanf("%d%d",&t,&k)==2)original.push_back({t,k});if(original.size()!=57)return 3;
 switch(d){case 1:Engine<1>(skip).run(limit);break;case 2:Engine<2>(skip).run(limit);break;case 3:Engine<3>(skip).run(limit);break;case 4:Engine<4>(skip).run(limit);break;case 5:Engine<5>(skip).run(limit);break;case 6:Engine<6>(skip).run(limit);break;default:return 4;}
}
