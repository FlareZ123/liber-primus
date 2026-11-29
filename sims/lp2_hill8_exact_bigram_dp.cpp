#include <algorithm>
#include <array>
#include <bit>
#include <cstdint>
#include <iostream>
#include <vector>
#include <limits>
#include <fstream>
#include <omp.h>
using namespace std;
constexpr int Q=29,W=8;
using I=int64_t;const I NEG=-(1LL<<60);
int rank8(vector<array<int,8>> a){int r=0;for(int j=0;j<8;++j){int k=r;while(k<(int)a.size()&&!a[k][j])++k;if(k==(int)a.size())continue;swap(a[r],a[k]);int x=1;while(x*a[r][j]%29!=1)++x;for(int l=j;l<8;++l)a[r][l]=a[r][l]*x%29;for(int i=r+1;i<(int)a.size();++i){int z=a[i][j];for(int l=j;l<8;++l)a[i][l]=(a[i][l]-z*a[r][l]+29*29)%29;}++r;if(r==(int)a.size())break;}return r;}
int main(int argc,char**argv){if(argc!=2)return 1;ifstream in(argv[1]);int n;in>>n;if(n<8||n>20)return 2;int m=2*n,N=1<<n;vector<array<int,8>> vs(n);for(auto&v:vs)for(auto&x:v)in>>x;vector<vector<I>> A(m,vector<I>(m)),B=A;for(auto& a:A)for(auto& x:a)in>>x;for(auto& a:B)for(auto& x:a)in>>x;vector<unsigned char> size(N),valid(N);for(int i=0;i<N;i++){size[i]=popcount((unsigned)i);if(size[i]==8){vector<array<int,8>> v;for(int j=0;j<n;j++)if(i&(1<<j))v.push_back(vs[j]);valid[i]=rank8(v)==8;}}
I best=NEG;vector<int> path;long long validsets=count(valid.begin(),valid.end(),1);cerr<<"valid sets "<<validsets<<"\n";
#pragma omp parallel for schedule(dynamic,1)
for(int s=0;s<m;s++){int start=1<<(s/2);vector<I> dp((size_t)N*m,NEG);dp[(size_t)start*m+s]=0;I local=NEG;int last=-1,maskbest=-1;
for(int mask=start;mask<N;++mask){if(!(mask&start)||size[mask]>8)continue;I*cur=&dp[(size_t)mask*m];if(size[mask]==8){if(!valid[mask])continue;for(int j=0;j<m;++j)if(cur[j]!=NEG&&cur[j]+B[j][s]>local){local=cur[j]+B[j][s];last=j;maskbest=mask;}continue;}
 unsigned rem=(N-1)^mask;while(rem){int k=countr_zero(rem);rem&=rem-1;I*dst=&dp[(size_t)(mask|(1<<k))*m];for(int j=0;j<m;++j)if(cur[j]!=NEG){dst[2*k]=max(dst[2*k],cur[j]+A[j][2*k]);dst[2*k+1]=max(dst[2*k+1],cur[j]+A[j][2*k+1]);}}
}
#pragma omp critical
if(local>best){best=local;path.clear();int mask=maskbest,j=last;while(mask!=start){path.push_back(j);I value=dp[(size_t)mask*m+j];mask^=1<<(j/2);int i=0;for(;i<m;++i)if(dp[(size_t)mask*m+i]!=NEG&&dp[(size_t)mask*m+i]+A[i][j]==value)break;if(i==m)abort();j=i;}path.push_back(s);reverse(path.begin(),path.end());cerr<<"best "<<best<<"\n";}
}
cout<<best<<"\n";for(int v:path)cout<<v<<" ";cout<<"\n";
}
