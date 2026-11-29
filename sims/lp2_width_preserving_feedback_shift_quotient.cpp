// C++20 exact shift-quotient support for fixed-width filtered permutation autokey.
// Each binary string represents a partial permutation; its mask is the set of
// possible transformed F labels. Fixture coordinates and original source
// equality are checked in lp2_width_preserving_autokey_lexical_sft.cjs.
#include <array>
#include <vector>
#include <string>
#include <unordered_map>
#include <iostream>
#include <algorithm>
#include <cstdint>
#include <chrono>
using namespace std;
constexpr int M=29;
using Map=array<int8_t,M>; using Queue=array<uint8_t,32>; using States=unordered_map<string,uint32_t>;
constexpr uint32_t ALL=(1u<<M)-1;
const vector<vector<int>> C={
 {3,5,24,18,26,18,18}, {6,7,23,10,15,2,27,27}, {2,10,25,20,15,21,11,11}, {22,15,6,19,13,18,16,20,9,11,11}, {3,25,0,1,2,18,23,9,26,27,15,15}, {10,17,0,10,20,11,27,17,26,19,25,25},
 {25,28,6,28,21,0,16,3,4,23,5,12,0,1,14,28,17,3,14,10,26,6,15,15},
 {12,4,7,11,16,27,5,24,25,3,13,4,27,9,19,10,21,8,7,2,27,2,8,2,14,25,25},
 {3,11,24,22,12,28,11,10,22,11,23,1,5,21,3,4,21,15,11,10,13,14,18,23,10,9,19,19}};
int mod(int x){return (x+M)%M;}
struct Engine {
 const vector<int>& c; int w,g,largest; bool mustKeep; Map f,rev; uint64_t nodes=0,cap; bool unknown=false; size_t maxOut;
 States& out; bool first; uint32_t initialMask;
 Engine(const vector<int>& c_,int w_,const Map& f_,States& o,bool first_,uint32_t mask_,uint64_t cap_=100000000,size_t maxOut_=3000000):c(c_),w(w_),g(c_.size()-1),f(f_),cap(cap_),maxOut(maxOut_),out(o),first(first_),initialMask(mask_){rev.fill(-1);for(int i=0;i<M;i++)if(f[i]>=0)rev[f[i]]=i;array<int,M> h{};largest=0;for(int t=0;t<g;t++)largest=max(largest,++h[c[t]]);mustKeep=2*w>g+largest;}
 int bind(int h,int v){if(f[h]>=0)return f[h]==v?0:-1;if(rev[v]>=0)return -1;f[h]=v;rev[v]=h;return 1;}
 void undo(int h,int v,int z){if(z==1){f[h]=-1;rev[v]=-1;}}
 void record(uint32_t mask){if(mask)out[string(reinterpret_cast<const char*>(f.data()),M)]|=mask;if(out.size()>=maxOut)unknown=true;}
 void dfs(const Queue& q,int t,int s,uint32_t mask){
  if(!mask||unknown)return;
  if(++nodes>cap){unknown=true;return;}
  int rem=g-t,h=q[0],r=1;while(r<w&&q[r]==h)r++;
  if(mustKeep){int count=0;for(int i=0;i<w;i++)count+=q[i]==s;if(w-count>rem)return;}
  else if(rem<w){array<uint8_t,M> cnt{};int maxcnt=0;for(int i=0;i<w;i++)maxcnt=max(maxcnt,int(++cnt[q[i]]));if(maxcnt+rem<w)return;}
  int cur=c[t],prev=c[t-1];
  if(t==g){if(r!=w)return;if(f[h]>=0){record(mask&~(1u<<mod(cur-f[h])));return;}for(int v=0;v<M&&!unknown;v++){int z=bind(h,v);if(z>=0){record(mask&~(1u<<mod(cur-v)));undo(h,v,z);}}return;}
  if(cur==0)dfs(q,t+1,s,mask);
  if(cur!=prev||r==w){
   Queue nq=q;for(int i=0;i<w-1;i++)nq[i]=q[i+1];
   int begin=f[h]<0?0:mod(cur-f[h]),end=f[h]<0?M:begin+1;
   for(int p=begin;p<end&&!unknown;p++){int v=mod(cur-p),z=bind(h,v);if(z<0)continue;nq[w-1]=p;dfs(nq,t+1,s,mask&~(1u<<p));undo(h,v,z);}
  }
  if(r<w&&cur!=prev){
   Queue nq=q;int d=q[r],pos=0;for(int i=r+1;i<w;i++)nq[pos++]=q[i];for(int i=0;i<r;i++)nq[pos++]=q[i];
   int p0=f[h]>=0?mod(prev-f[h]):f[d]>=0?mod(cur-f[d]):-1;
   int begin=p0<0?0:p0,end=p0<0?M:p0+1;
   for(int p=begin;p<end&&!unknown;p++){int v=mod(prev-p),u=mod(cur-p),z=bind(h,v);if(z<0)continue;int z2=bind(d,u);if(z2>=0){nq[w-1]=p;dfs(nq,t+1,s,mask&~(1u<<p));undo(d,u,z2);}undo(h,v,z);}
  }
 }
 void run(){for(int k=0;k<(first?1:M)&&!unknown;k++){int p0=mod(c[0]-k);for(int s=0;s<M&&!unknown;s++){int z=bind(s,k);if(z<0)continue;Queue q{};for(int i=0;i<w-1;i++)q[i]=s;q[w-1]=p0;dfs(q,1,s,initialMask&~(1u<<p0));undo(s,k,z);}}}
};
int main(int argc,char**argv){
 int width=argc>1?stoi(argv[1]):6,n=argc>2?stoi(argv[2]):6;
 if(width<1||width>32||n<1||n>9)return 2;
 Map empty;empty.fill(-1);States state{{string(reinterpret_cast<const char*>(empty.data()),M),ALL}};
 vector<int> order;for(int i=0;i<n;i++)order.push_back(i);
 if(argc>3){order.clear();for(int i=3;i<argc;i++){int j=stoi(argv[i]);if(j<0||j>=9)return 2;order.push_back(j);}}
 bool first=true;
 for(int idx:order){
  const auto& c=C.at(idx);int w=min(width,int(c.size())+1);States next;uint64_t nodes=0;size_t sat=0;bool unknown=false;auto t=chrono::steady_clock::now();
  for(const auto& [a,mask]:state){Map f;copy_n(a.begin(),M,f.begin());size_t before=next.size();Engine e(c,w,f,next,first,mask);e.run();nodes+=e.nodes;if(next.size()>before)sat++;if(e.unknown){unknown=true;break;}}
  cout<<"width="<<width<<" pair="<<idx<<" representative="<<w<<" incoming="<<state.size()<<" outgoing="<<next.size()<<" additions="<<sat<<" nodes="<<nodes<<" unknown="<<unknown<<" seconds="<<chrono::duration<double>(chrono::steady_clock::now()-t).count()<<endl;
  if(unknown){cout<<"UNKNOWN"<<endl;return 0;}
  if(next.empty()){cout<<"UNSAT"<<endl;return 0;}
  state.swap(next);first=false;
 }
 cout<<"SAT (partial-map union nonempty, not plaintext recovery)"<<endl;
}
