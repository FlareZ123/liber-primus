// C++17; stdin: 29 rows of six GP29 values in printed row order.
// Exhausts every distinct nonzero share coordinate modulo common scaling,
// every invertible affine secret label, with at most one corrupt share/row.
#include <array>
#include <cassert>
#include <cstdint>
#include <iostream>
using Row=std::array<int,6>;
using Matrix=std::array<Row,29>;
using Mask=uint32_t;
int inv[29],diff[29][29];
int mod(int x){ x%=29;return x<0?x+29:x; }
struct Stats{uint64_t coordinates=0,direct=0,affine=0;std::array<uint64_t,29> prefix{};Row first{};int a=0,b=0;};
struct Search{
    const Matrix& y; Stats stats; Row x{1,0,0,0,0,0};
    Mask domain(int row,const Row& w,const Row& l,const Row& z) const {
        int s=0,p=0;for(int i=0;i<6;i++){s+=w[i]*y[row][i];p+=l[i]*y[row][i];}
        s%=29;p%=29;Mask m=0;for(int i=0;i<6;i++)m|=Mask(1)<<((p+s*z[i])%29);return m;
    }
    void evaluate(){
        stats.coordinates++;Row w{},l{},z{};int prod=1;
        for(int v:x)prod=mod(-prod*v);
        for(int i=0;i<6;i++){int a=1;for(int j=0;j<6;j++)if(i!=j)a=a*diff[x[i]][x[j]]%29;w[i]=a;z[i]=prod*inv[x[i]]%29;l[i]=mod(-a*z[i]);}
        std::array<Mask,29> d{};d[0]=domain(0,w,l,z);d[1]=domain(1,w,l,z);
        // Any affine label is uniquely determined by its values at rows 0 and 1.
        std::array<int,36> as{},bs{};int n=0;
        for(Mask a0=d[0];a0;a0&=a0-1){int b=__builtin_ctz(a0);for(Mask a1=d[1];a1;a1&=a1-1){int a=mod(__builtin_ctz(a1)-b);if(a){as[n]=a;bs[n]=b;n++;}}}
        stats.prefix[1]+=n;
        for(int r=2;r<29&&n;r++){
            d[r]=domain(r,w,l,z);int k=0;
            for(int i=0;i<n;i++)if(d[r]&(Mask(1)<<((as[i]*r+bs[i])%29))){as[k]=as[i];bs[k++]=bs[i];}
            n=k;stats.prefix[r]+=n;
        }
        if(n){if(!stats.affine){stats.first=x;stats.a=as[0];stats.b=bs[0];}stats.affine+=n;for(int i=0;i<n;i++)if(as[i]==1&&bs[i]==0)stats.direct++;}
    }
    void dfs(int k,Mask used){if(k==6){evaluate();return;}for(int v=2;v<29;v++)if(!(used&(Mask(1)<<v))){x[k]=v;dfs(k+1,used|(Mask(1)<<v));}}
    Stats run(){dfs(1,Mask(1)<<1);return stats;}
};
int main(){
    for(int i=1;i<29;i++)for(int j=1;j<29;j++)if(i*j%29==1)inv[i]=j;
    for(int a=0;a<29;a++)for(int b=0;b<29;b++)diff[a][b]=inv[mod(a-b)];
    Matrix y{};for(auto& row:y)for(int& v:row){if(!(std::cin>>v)||v<0||v>=29)return 2;}
    auto s=Search{y}.run();std::cout<<"coordinates="<<s.coordinates<<" direct="<<s.direct<<" affine="<<s.affine<<"\nprefix=";for(int i=1;i<29;i++)std::cout<<s.prefix[i]<<(i==28?'\n':',');
    if(s.affine){std::cout<<"first=";for(int v:s.first)std::cout<<v<<',';std::cout<<" a="<<s.a<<" b="<<s.b<<'\n';}
    assert(s.coordinates==9687600);
}
