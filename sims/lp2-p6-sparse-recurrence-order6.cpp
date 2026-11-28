// Exact order-six affine recurrence enumeration, reverse time.
// Input: 57 physical position/value pairs from lp2-p6-sparse-recurrence.cjs.
// Requires AVX-512BW and OpenMP. No floating-point arithmetic.
#include <immintrin.h>
#include <array>
#include <cstdint>
#include <cstdio>
#include <vector>
#include <algorithm>
#include <omp.h>
using V=__m512i;
static inline V spl(int x){return _mm512_set1_epi16(x);}
static inline V mod(V x){return _mm512_sub_epi16(x,_mm512_mullo_epi16(_mm512_mulhi_epu16(x,spl(2260)),spl(29)));}
static inline V add(V a,V b){return _mm512_add_epi16(a,b);}
static inline V mul(V a,V b){return _mm512_mullo_epi16(a,b);}
static inline int m(int x){return (x%29+29)%29;}
static int inv(int x){for(int i=1;i<29;i++)if(x*i%29==1)return i;return 0;}
using Row=std::pair<int,int>;
std::vector<Row> physical;
std::array<int,6> seed;
int target[4];
static bool check(const int b[6],int h,bool skip,int through){
 int anchor=1922-skip;std::array<int,3109> seq{};for(int i=0;i<6;i++)seq[anchor+i]=seed[i];
 auto coord=[skip](int t){return t-(skip?int(t>1570)+int(t>2745)+int(t>3049):0);};
 int pos=anchor;
 for(auto it=physical.rbegin();it!=physical.rend();++it){int t=coord(it->first);if(t>=anchor)continue;while(pos>t){int v=h;for(int j=0;j<6;j++)v+=b[j]*seq[pos+j];seq[--pos]=v%29;}if(seq[t]!=it->second)return false;}
 pos=anchor+5;int ib=inv(b[5]);for(auto [ot,v]:physical){if(ot<=1927||ot>through)continue;int t=coord(ot);while(pos<t){int a=seq[pos-5]-h;for(int j=0;j<5;j++)a-=b[j]*seq[pos-4+j];seq[++pos]=m(a*ib);}if(seq[t]!=v)return false;}return true;
}
int main(){
 int t,x;while(scanf("%d%d",&t,&x)==2)physical.emplace_back(t,x);
 if(physical.size()!=57||!std::is_sorted(physical.begin(),physical.end()))return 2;
 for(auto [t,x]:physical){if(t>=1922&&t<=1927)seed[t-1922]=x;if(t>=1783&&t<=1786)target[1786-t]=x;}
 alignas(64) uint16_t lanes[32];for(int i=0;i<32;i++)lanes[i]=i%29;const V vb0=_mm512_load_si512(lanes);
 uint64_t total=0,selected=0,trainPhys=0,trainSkip=0,fullPhys=0,fullSkip=0,homogeneous=0,degenerate=0;
 const int count=29*29*29*29*28;
 #pragma omp parallel for schedule(static) reduction(+:total,selected,trainPhys,trainSkip,fullPhys,fullSkip,homogeneous,degenerate)
 for(int n=0;n<count;n++){
  int k=n;int b[6];b[0]=0;b[5]=k%28+1;k/=28;for(int j=1;j<=4;j++){b[j]=k%29;k/=29;}
  V bc[6]={vb0,spl(b[1]),spl(b[2]),spl(b[3]),spl(b[4]),spl(b[5])};
  V v[6],w[6];for(int j=0;j<6;j++){v[j]=spl(seed[j]);w[j]=spl(0);}int head=0;
  auto step=[&](){V av=spl(0),aw=spl(1);for(int j=0;j<6;j++){int p=head+j;if(p>=6)p-=6;av=add(av,mul(bc[j],v[p]));aw=add(aw,mul(bc[j],w[p]));}head=(head+5)%6;v[head]=mod(av);w[head]=mod(aw);};
  for(int i=0;i<136;i++)step();
  V residual[4],response[4];
  for(int j=0;j<4;j++){if(j)step();residual[j]=mod(add(spl(target[j]+29),_mm512_sub_epi16(spl(0),v[head])));response[j]=w[head];}
  V vr=spl(0),wr=spl(0);for(int j=0;j<4;j++){__mmask32 pick=_mm512_cmpeq_epi16_mask(wr,spl(0))&_mm512_cmpneq_epi16_mask(response[j],spl(0));vr=_mm512_mask_mov_epi16(vr,pick,residual[j]);wr=_mm512_mask_mov_epi16(wr,pick,response[j]);}
  __mmask32 good=(1u<<29)-1;for(int j=0;j<4;j++)good&=_mm512_cmpeq_epi16_mask(mod(mul(residual[j],wr)),mod(mul(response[j],vr)));
  __mmask32 zero=_mm512_cmpeq_epi16_mask(wr,spl(0));for(int j=0;j<4;j++)good&=~(zero&_mm512_cmpneq_epi16_mask(residual[j],spl(0)));
  total+=29;if(!good)continue;
  alignas(64) uint16_t rr[32],ww[32];_mm512_store_si512(rr,vr);_mm512_store_si512(ww,wr);
  while(good){unsigned i=__builtin_ctz(good);good&=good-1;b[0]=i;int h0=ww[i]?rr[i]*inv(ww[i])%29:0,h1=ww[i]?h0+1:29;if(!ww[i])degenerate++;for(int h=h0;h<h1;h++){selected++;if(h==0)homogeneous++;
   bool a=check(b,h,false,1927),s=check(b,h,true,1927);trainPhys+=a;trainSkip+=s;if(a&&check(b,h,false,3055)){fullPhys++;printf("FULL physical %d %d %d %d %d %d %d\n",b[0],b[1],b[2],b[3],b[4],b[5],h);}if(s&&check(b,h,true,3055)){fullSkip++;printf("FULL skip %d %d %d %d %d %d %d\n",b[0],b[1],b[2],b[3],b[4],b[5],h);}
  }}
 }
 printf("reverse coefficient vectors=%llu affine pairs passing p37=%llu homogeneous=%llu zero-response=%llu trainPhysical=%llu trainSkip=%llu fullPhysical=%llu fullSkip=%llu\n",(unsigned long long)total,(unsigned long long)selected,(unsigned long long)homogeneous,(unsigned long long)degenerate,(unsigned long long)trainPhys,(unsigned long long)trainSkip,(unsigned long long)fullPhys,(unsigned long long)fullSkip);
}
