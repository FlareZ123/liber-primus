#include <cassert>
#include <array>
#include <cstdint>
#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
constexpr int P=29,G=13,D=10;
// Fixed fixture derived by lp2-p6-sparse-recurrence.cjs from the pinned sources.
// Data 0: original. Data 1..8: within-group additive-shift controls. Data 9: corrupted plant.
const vector<vector<int>> pos={{112,113,114,115},{389,390,391},{562,563,564},{785,786,787,788},{871,872},{1153,1154,1155,1156,1157},{1568,1569,1571,1572},{1783,1784,1785,1786},{1922,1923,1924,1925,1926,1927},{2225,2226,2227,2228,2229},{2404,2405,2406,2407},{2742,2743,2744,2746,2747,2748},{3048,3050,3051,3052,3053,3054,3055}};
const vector<vector<int>> val={{6,14,23,6},{17,14,7},{3,0,1},{25,5,26,2},{24,5},{19,14,18,15,17},{25,19,27,26},{12,1,1,22},{20,7,7,7,13,4},{19,12,19,2,5},{20,20,12,6},{26,23,1,7,13,22},{7,1,12,23,13,2,18}};
const int marks[]={1570,2745,3049};
int mod(int x){x%=P;return x<0?x+P:x;}
int ipow(int e){int r=1;while(e--)r*=P;return r;}
int inv[P];
using Row=array<int,4>; using Mat=array<Row,4>;
Mat mul(Mat a,Mat b,int n){Mat c{};for(int i=0;i<n;i++)for(int j=0;j<n;j++){int x=0;for(int k=0;k<n;k++)x+=a[i][k]*b[k][j];c[i][j]=x%P;}return c;}
Row mul(Row a,Mat b,int n){Row c{};for(int j=0;j<n;j++){int x=0;for(int k=0;k<n;k++)x+=a[k]*b[k][j];c[j]=x%P;}return c;}
struct Best{int all=-1,train=-1,hold=-1,minhold=100,allmask=0,trainmask=0,coef=0,id=0,traincoef=0,trainid=0;long long nall=0,ntrain=0,ntrainheld=0;};
int main(){for(int a=1;a<P;a++)for(int b=1;b<P;b++)if(a*b%P==1)inv[a]=b;
 int weight[1<<G]={};for(int m=1;m<(1<<G);m++){int j=__builtin_ctz((unsigned)m);weight[m]=weight[m^(1<<j)]+val[j].size();}
 int offset[D][G]={};uint32_t rng=0x44b109;for(int k=1;k<D-1;k++)for(int j=0;j<G;j++){rng^=rng<<13;rng^=rng>>17;rng^=rng<<5;offset[k][j]=rng%P;}
 vector<int> plant={4,17,9};for(int t=3;t<3109;t++)plant.push_back(mod(2*plant[t-1]+3*plant[t-2]+5*plant[t-3]+11));
 for(int skip=0;skip<2;skip++)for(int d=1;d<=3;d++){
  int n=d+1,N=ipow(n),coefN=ipow(d),trainMask=(1<<9)-1;array<Best,D> best{};vector<uint16_t> hits(N);vector<int> touched;long long tested=0;
  for(int coef=0;coef<coefN;coef++){
   Row a{};int tmp=coef;for(int j=0;j<d;j++){a[j]=tmp%P;tmp/=P;}if(!a[d-1])continue;tested++;
   Mat M{};for(int j=0;j<d-1;j++)M[j][j+1]=1;for(int j=0;j<d;j++)M[d-1][d-1-j]=a[j];M[d-1][d]=1;M[d][d]=1;
   Mat pw[12];pw[0]=M;for(int j=1;j<12;j++)pw[j]=mul(pw[j-1],pw[j-1],n);
   int A[G][7][4+D]={},rank[G]={},pivot[G][4]={};
   for(int g=0;g<G;g++){
    int len=pos[g].size();for(int j=0;j<len;j++){
     int t=pos[g][j];if(skip)for(int m:marks)t-=m<pos[g][j];Row v{};v[0]=1;for(int b=0;t;b++,t>>=1)if(t&1)v=mul(v,pw[b],n);
     for(int k=0;k<n;k++)A[g][j][k]=v[k];for(int k=0;k<D;k++)A[g][j][n+k]=k==D-1?mod(plant[pos[g][j]]+((g==1||g==4||g==8||g==11)?1:0)):mod(val[g][j]+offset[k][g]);}
    int r=0;for(int col=0;col<n;col++){int p=r;while(p<len&&!A[g][p][col])p++;if(p==len)continue;for(int k=0;k<n+D;k++)swap(A[g][p][k],A[g][r][k]);int z=inv[A[g][r][col]];for(int k=col;k<n+D;k++)A[g][r][k]=A[g][r][k]*z%P;
     for(int j=0;j<len;j++)if(j!=r&&A[g][j][col]){int f=A[g][j][col];for(int k=col;k<n+D;k++)A[g][j][k]=mod(A[g][j][k]-f*A[g][r][k]);}pivot[g][r++]=col;}
    rank[g]=r;
   }
   for(int data=0;data<D;data++){
    touched.clear();for(int g=0;g<G;g++){
     int r=rank[g],len=val[g].size();bool ok=true;for(int j=r;j<len;j++)if(A[g][j][n+data])ok=false;if(!ok)continue;
     int free[4],nf=0;for(int j=0;j<n;j++){bool isP=false;for(int k=0;k<r;k++)isP|=pivot[g][k]==j;if(!isP)free[nf++]=j;}
     int count=ipow(nf);for(int z=0;z<count;z++){
      Row v{};int q=z;for(int j=0;j<nf;j++){v[free[j]]=q%P;q/=P;}for(int j=0;j<r;j++){int x=A[g][j][n+data];for(int k=0;k<nf;k++)x-=A[g][j][free[k]]*v[free[k]];v[pivot[g][j]]=mod(x);}int id=0;for(int j=n-1;j>=0;j--)id=id*P+v[j];if(!hits[id])touched.push_back(id);hits[id]|=1<<g;}
    }
    auto &b=best[data];for(int id:touched){int m=hits[id],full=weight[m],tr=weight[m&trainMask],held=full-tr;hits[id]=0;
     if(full>b.all){b.all=full;b.nall=0;b.allmask=m;b.coef=coef;b.id=id;}if(full==b.all)b.nall++;
     if(tr>b.train){b.train=tr;b.hold=-1;b.minhold=100;b.ntrain=0;b.ntrainheld=0;}if(tr==b.train){b.ntrain++;b.minhold=min(b.minhold,held);if(held>b.hold){b.hold=held;b.ntrainheld=0;b.trainmask=m;b.traincoef=coef;b.trainid=id;}if(held==b.hold)b.ntrainheld++;}
    }
   }
  }
  for(int k=0;k<D;k++){auto b=best[k];cout<<skip<<' '<<d<<' '<<k<<' '<<tested<<' '<<b.all<<' '<<b.nall<<' '<<b.allmask<<' '<<b.coef<<' '<<b.id<<' '<<b.train<<' '<<b.ntrain<<' '<<b.minhold<<' '<<b.hold<<' '<<b.ntrainheld<<' '<<b.trainmask<<' '<<b.traincoef<<' '<<b.trainid<<'\n';}cout.flush();if(!skip&&d==3){auto b=best[D-1];assert(b.all==40&&b.train==24&&b.hold==16&&b.ntrain==1&&b.coef==4294&&b.id==276345);}
 }
}
