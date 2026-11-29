#include <array>
#include <cassert>
#include <cstdint>
#include <iostream>
#include <vector>
#include <algorithm>
#include <omp.h>
using namespace std;
constexpr int P=29,G=13,MAX=6;
// Only the frozen source-derived sum packet and receiver geometry enter the original solve.
const vector<vector<int>> pos={{112,113,114,115},{389,390,391},{562,563,564},{785,786,787,788},{871,872},{1153,1154,1155,1156,1157},{1568,1569,1571,1572},{1783,1784,1785,1786},{1922,1923,1924,1925,1926,1927},{2225,2226,2227,2228,2229},{2404,2405,2406,2407},{2742,2743,2744,2746,2747,2748},{3048,3050,3051,3052,3053,3054,3055}};
const int sums[G]={20,9,4,0,0,25,10,7,0,28,0,5,18},marks[]={1570,2745,3049};
int mod(int x){x%=P;return x<0?x+P:x;}
long long ipow(int e){long long r=1;while(e--)r*=P;return r;}
int inv[P];
using Row=array<int,MAX>; using Mat=array<Row,MAX>;
Mat mul(const Mat&a,const Mat&b,int n){Mat c{};for(int i=0;i<n;i++)for(int j=0;j<n;j++){int x=0;for(int k=0;k<n;k++)x+=a[i][k]*b[k][j];c[i][j]=x%P;}return c;}
Row mul(const Row&a,const Mat&b,int n){Row c{};for(int j=0;j<n;j++){int x=0;for(int k=0;k<n;k++)x+=a[k]*b[k][j];c[j]=x%P;}return c;}
struct Reduced{int rank;bool valid[2];Row solution[2];};
Reduced reduce(const int input[G][MAX+2],int count,int n){int a[G][MAX+2]{};for(int j=0;j<count;j++)for(int k=0;k<n+2;k++)a[j][k]=input[j][k];int piv[MAX],r=0;for(int col=0;col<n;col++){int p=r;while(p<count&&!a[p][col])p++;if(p==count)continue;for(int k=0;k<n+2;k++)swap(a[p][k],a[r][k]);int z=inv[a[r][col]];for(int k=col;k<n+2;k++)a[r][k]=a[r][k]*z%P;for(int j=0;j<count;j++)if(j!=r&&a[j][col]){int f=a[j][col];for(int k=col;k<n+2;k++)a[j][k]=mod(a[j][k]-f*a[r][k]);}piv[r++]=col;}
 Reduced out{};out.rank=r;for(int q=0;q<2;q++){out.valid[q]=true;for(int j=r;j<count;j++)if(a[j][n+q])out.valid[q]=false;for(int j=0;j<r;j++)out.solution[q][piv[j]]=a[j][n+q];}return out;}
int main(int argc,char**argv){for(int a=1;a<P;a++)for(int b=1;b<P;b++)if(a*b%P==1)inv[a]=b;
 const int dmin=argc>1?atoi(argv[1]):1,dmax=argc>2?atoi(argv[2]):4;const int first=argc>3?atoi(argv[3]):0,last=argc>4?atoi(argv[4]):29;
 vector<int> plant={4,17,9,21};for(int t=4;t<3109;t++)plant.push_back(mod(2*plant[t-1]+3*plant[t-2]+5*plant[t-3]+8*plant[t-4]+11));int ps[G]={};for(int g=0;g<G;g++)for(int t:pos[g])ps[g]=mod(ps[g]+plant[t]);
 for(int skip=0;skip<2;skip++)for(int d=dmin;d<=dmax;d++){
  int n=d+1;long long coefN=ipow(d),base=ipow(d-1),lo=max(1,first)*base,hi=min(29,last)*base;
  long long train0=0,train1=0,full0=0,full1=0,trainstates0=0,trainstates1=0,fullstates0=0,fullstates1=0;bool found=false;
  int pp[G][7]={};for(int g=0;g<G;g++)for(int j=0;j<(int)pos[g].size();j++){int t=pos[g][j];if(skip)for(int m:marks)t-=m<pos[g][j];pp[g][j]=t;}
  #pragma omp parallel for schedule(static) reduction(+:train0,train1,full0,full1,trainstates0,trainstates1,fullstates0,fullstates1) reduction(||:found)
  for(long long coef=lo;coef<hi;coef++){
   Row a{};long long tmp=coef;for(int j=0;j<d;j++){a[j]=tmp%P;tmp/=P;}
   Mat M{};for(int j=0;j<d-1;j++)M[j][j+1]=1;for(int j=0;j<d;j++)M[d-1][d-1-j]=a[j];M[d-1][d]=1;M[d][d]=1;
   Mat pw[12];pw[0]=M;for(int j=1;j<12;j++)pw[j]=mul(pw[j-1],pw[j-1],n);
   int A[G][MAX+2]={};for(int g=0;g<9;g++){
    int t=pp[g][0];Row v{};v[0]=1;for(int b=0;t;b++,t>>=1)if(t&1)v=mul(v,pw[b],n);
    for(int j=0;j<(int)pos[g].size();j++){if(j)for(int h=pp[g][j-1];h<pp[g][j];h++)v=mul(v,M,n);for(int k=0;k<n;k++)A[g][k]=(A[g][k]+v[k])%P;}A[g][n]=sums[g];A[g][n+1]=ps[g];
   }
   auto tr=reduce(A,9,n);if(tr.valid[0]){train0++;trainstates0+=ipow(n-tr.rank);}if(tr.valid[1]){train1++;trainstates1+=ipow(n-tr.rank);}if(!tr.valid[0]&&!tr.valid[1])continue;
   for(int g=9;g<G;g++){
    int t=pp[g][0];Row v{};v[0]=1;for(int b=0;t;b++,t>>=1)if(t&1)v=mul(v,pw[b],n);
    for(int j=0;j<(int)pos[g].size();j++){if(j)for(int h=pp[g][j-1];h<pp[g][j];h++)v=mul(v,M,n);for(int k=0;k<n;k++)A[g][k]=(A[g][k]+v[k])%P;}A[g][n]=sums[g];A[g][n+1]=ps[g];
   }
   auto f=reduce(A,G,n);for(int q=0;q<2;q++)if(f.valid[q]){if(q==0){full0++;fullstates0+=ipow(n-f.rank);}else{full1++;fullstates1+=ipow(n-f.rank);if(!skip&&d==4&&a[0]==2&&a[1]==3&&a[2]==5&&a[3]==8&&f.rank==n&&f.solution[q]==Row{4,17,9,21,11,0})found=true;}
    #pragma omp critical
    {cout<<"survivor clock="<<skip<<" order="<<d<<" data="<<q<<" rank="<<f.rank<<" coef="<<coef<<" solution=";for(int k=0;k<n;k++)cout<<f.solution[q][k]<<',';cout<<'\n';}
   }
  }
  cout<<"summary clock="<<skip<<" order="<<d<<" coefficients="<<hi-lo<<" train(original,plant)="<<train0<<','<<train1<<" trainstates="<<trainstates0<<','<<trainstates1<<" full="<<full0<<','<<full1<<" fullstates="<<fullstates0<<','<<fullstates1<<" plantfound="<<found<<'\n';cout.flush();if(!skip&&d==4&&first==0&&last==29)assert(found);
 }
}
