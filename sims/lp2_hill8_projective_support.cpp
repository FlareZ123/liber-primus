// Exact GF(29) projective inverse-row support search, width eight.
// The AVX-512 path checks sixteen independent directions in parallel.
#include <algorithm>
#include <array>
#include <bit>
#include <chrono>
#include <cstdint>
#include <fstream>
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>
#include <immintrin.h>
#include <omp.h>
using V4=std::array<int,4>;
using V8=std::array<int,8>;
constexpr int Q=29, WIDTH=8, SUFFIX=Q*Q*Q*Q;
constexpr char ABC[]="0123456789ABCDEFGHIJKLMNOPQRS";
V4 digits(int n){V4 v{};for(int i=3;i>=0;--i){v[i]=n%Q;n/=Q;}return v;}
bool normalized(const V4& v){for(int x:v)if(x)return x==1;return false;}
std::vector<V8> read_blocks(const std::string& filename){
 std::ifstream f(filename); std::string line; if(!(f>>line)||line.size()%8)throw std::runtime_error("bad input length");
 std::vector<V8> blocks(line.size()/8);for(size_t i=0;i<line.size();++i){auto p=std::find(ABC,ABC+Q,line[i]);if(p==ABC+Q)throw std::runtime_error("bad digit");blocks[i/8][i%8]=int(p-ABC);}return blocks;
}
int dot4(const V4& v,const V8& x,int off){return (v[0]*x[off]+v[1]*x[off+1]+v[2]*x[off+2]+v[3]*x[off+3])%Q;}
int dot8(const V8& v,const V8& x){int s=0;for(int k=0;k<8;++k)s+=v[k]*x[k];return s%Q;}
struct Hit{V8 v;uint32_t train,full;};
Hit inspect(const V8& v,const std::vector<V8>& c,int train){Hit h{v,0,0};for(int i=0;i<(int)c.size();++i){uint32_t b=1u<<dot8(v,c[i]);h.full|=b;if(i<train)h.train|=b;}return h;}
int main(int argc,char** argv){
 if(argc!=5)throw std::runtime_error("usage: hill8_support input train group_start group_end (-1=all)");
 auto c=read_blocks(argv[1]);int train=std::stoi(argv[2]);if(train<1||train>(int)c.size())throw std::runtime_error("bad split");
 int lo=std::stoi(argv[3]),hi=std::stoi(argv[4]),groups=(SUFFIX+15)/16;if(hi<0)hi=groups;if(lo<0||hi>groups||lo>=hi)throw std::runtime_error("bad range");
 std::vector<V4> prefixes;for(int p=1;p<SUFFIX;++p){auto v=digits(p);if(normalized(v))prefixes.push_back(v);}if(prefixes.size()!=25260)throw std::runtime_error("prefix count");
 std::vector<uint8_t> pd(prefixes.size()*train);
 #pragma omp parallel for
 for(int p=0;p<(int)prefixes.size();++p)for(int t=0;t<train;++t)pd[(size_t)p*train+t]=dot4(prefixes[p],c[t],0);
 std::vector<Hit> hits;
 auto start=std::chrono::steady_clock::now();
 std::cerr<<"start groups "<<lo<<".."<<hi<<" train "<<train<<" rows "<<c.size()<<" threads "<<omp_get_max_threads()<<"\n";
 #pragma omp parallel
 {
 std::vector<Hit> local;
 std::vector<std::array<uint8_t,16>> sd(train);
 std::array<V4,16> suffixes;
 const __m512i one=_mm512_set1_epi32(1), q=_mm512_set1_epi32(Q), threshold=_mm512_set1_epi32(28);
 #pragma omp for schedule(dynamic,8)
 for(int g=lo;g<hi;++g){
   int n=std::min(16,SUFFIX-16*g);unsigned valid=(1u<<n)-1;
   for(int k=0;k<16;++k)suffixes[k]=digits(std::min(16*g+k,SUFFIX-1));
   for(int t=0;t<train;++t)for(int k=0;k<16;++k)sd[t][k]=dot4(suffixes[k],c[t],4);
   for(int p=0;p<(int)prefixes.size();++p){
     const uint8_t* a=pd.data()+(size_t)p*train;
     __m512i seen=_mm512_setzero_si512();unsigned done=0;
     for(int t=0;t<train;){
       int end=std::min(train,t+16);
       for(;t<end;++t){
         __m128i sv=_mm_loadu_si128(reinterpret_cast<const __m128i*>(sd[t].data()));
         __m512i x=_mm512_add_epi32(_mm512_cvtepu8_epi32(sv),_mm512_set1_epi32(a[t]));
         x=_mm512_mask_sub_epi32(x,_mm512_cmp_epi32_mask(x,q,_MM_CMPINT_GE),x,q);
         seen=_mm512_or_si512(seen,_mm512_sllv_epi32(one,x));
       }
       done=_mm512_cmp_epi32_mask(_mm512_popcnt_epi32(seen),threshold,_MM_CMPINT_GE);
       if((done&valid)==valid)break;
     }
     unsigned alive=(~done)&valid;
     while(alive){int k=std::countr_zero(alive);alive&=alive-1;V8 v{};std::copy(prefixes[p].begin(),prefixes[p].end(),v.begin());std::copy(suffixes[k].begin(),suffixes[k].end(),v.begin()+4);
       Hit h=inspect(v,c,train);if(std::popcount(h.train)>27)throw std::runtime_error("SIMD/scalar mismatch");local.push_back(h);
     }
   }
   if((g+1)%2000==0){
    #pragma omp critical
    std::cerr<<"group "<<g+1<<" seconds "<<std::chrono::duration<double>(std::chrono::steady_clock::now()-start).count()<<"\n";
   }
 }
 #pragma omp critical
 hits.insert(hits.end(),local.begin(),local.end());
 }
 // Prefix-zero directions are separate and belong to the first shard only.
 if(lo==0)for(auto s:prefixes){V8 v{};std::copy(s.begin(),s.end(),v.begin()+4);auto h=inspect(v,c,train);if(std::popcount(h.train)<=27)hits.push_back(h);}
 std::sort(hits.begin(),hits.end(),[](const Hit& a,const Hit& b){return a.v<b.v;});
 uint64_t scanned=(uint64_t)(std::min(SUFFIX,16*hi)-16*lo)*prefixes.size()+(lo==0?prefixes.size():0);
 size_t full=0;for(auto& h:hits){if(std::popcount(h.full)<=27)++full;for(int x:h.v)std::cout<<ABC[x];std::cout<<" "<<h.train<<" "<<h.full<<"\n";}
 std::cerr<<"scanned "<<scanned<<" train_hits "<<hits.size()<<" full_hits "<<full<<" seconds "<<std::chrono::duration<double>(std::chrono::steady_clock::now()-start).count()<<"\n";
}
