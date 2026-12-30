// Each of the twelve shelf faces owns 180 rental cases, two flanking
// posters, one end display and four wall features. Staff picks have a
// single location too. Only the New Releases wall carries extra stock.
export const aisleCount=30*6,staffSide=12*6
export function plan(movies){
 const shelves={}
 for(const m of movies)(shelves[m.shelf]??=[]).push(m)
 for(const [section,titles] of Object.entries(shelves)){
  const expected=section==='New Releases'?24:section==='Staff Picks'?staffSide*2:aisleCount+7
  if(titles.length!==expected)throw Error('Stock count for '+section)
  if(section==='New Releases')continue
  const alpha=m=>m.name.replace(/^(The |A |An )/,'')
  titles.sort((a,b)=>alpha(a).localeCompare(alpha(b),'en'))
  if(section==='Staff Picks'){
   // Mix genres in the display while keeping the aisle collections alphabetical.
   const deck=[...titles]
   for(let i=0;i<titles.length;i++)titles[i]=deck[i*23%titles.length]
  }else{
   const end={Action:'Speed',Comedy:'Dumb and Dumber',Horror:'The Thing','Sci-Fi':'Jurassic Park',Drama:'The Shawshank Redemption',Adventure:'Willow',Crime:'Scarface',Family:'The Lion King',Thriller:'The Firm',Romance:'Pretty Woman',Cult:'Big Trouble in Little China',Classics:'Citizen Kane'}[section]
   const cover=titles.find(m=>m.name===end)
   if(!cover)throw Error('Missing end display '+end)
   const others=titles.filter(m=>m!==cover&&m.id<600)
   const picks=[cover,...[3,10,17,24,31,38].map(i=>others[i])]
   const regular=titles.filter(m=>!picks.includes(m))
   shelves[section]=[...regular,...picks]
  }
 }
 return shelves
}
