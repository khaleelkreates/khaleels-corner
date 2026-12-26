import {defineType,defineField} from 'sanity';
const chapter=(name,title)=>defineField({name,title,type:'object',fields:[
 defineField({name:'title',type:'string',title:'Chapter title'}),
 defineField({name:'text',type:'text',title:'Introduction',rows:3})
]});
export const yearbookEdition=defineType({
 name:'yearbookEdition',title:'Yearbook edition',type:'document',
 fields:[
  defineField({name:'year',title:'Publication year',type:'number',validation:r=>r.required().integer().min(2000).max(2100)}),
  defineField({name:'enabled',title:'Include in public build',type:'boolean',initialValue:false,description:'Publication also requires YEARBOOK_PUBLISH=true in the deployment environment.'}),
  defineField({name:'title',title:'Cover title',type:'string',validation:r=>r.required().max(90)}),
  defineField({name:'coverLabel',title:'Cover label',type:'string',validation:r=>r.max(80)}),
  defineField({name:'coverAuthor',title:'Name on the cover',type:'string',validation:r=>r.max(80)}),
  defineField({name:'subtitle',title:'Cover subtitle',type:'string',validation:r=>r.max(140)}),
  defineField({name:'introduction',title:'Opening introduction',type:'text',rows:5}),
  defineField({name:'chapters',title:'Chapter introductions',type:'object',fields:[chapter('love','Love & Lagos'),chapter('life','Life & perspective'),chapter('growth','Growth & ambition'),chapter('other','Other stories')]}),
  defineField({name:'captions',title:'Story captions',type:'array',description:'Use the article address slug to match each caption to its story.',of:[{type:'object',fields:[
   defineField({name:'slug',title:'Article slug',type:'string',validation:r=>r.required().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)}),
   defineField({name:'text',title:'Caption',type:'text',rows:3,validation:r=>r.required().max(350)})
  ],preview:{select:{title:'slug',subtitle:'text'}}}]}),
  defineField({name:'beyond',title:'Beyond the articles',type:'text',rows:5}),
  defineField({name:'finesse',title:'Finesse Labs introduction',type:'object',description:'Public-facing project overview only. Keep private episodes and character material out of this field.',fields:[
   defineField({name:'enabled',title:'Show introduction',type:'boolean',initialValue:false}),
   defineField({name:'title',title:'Project name',type:'string',validation:r=>r.max(80)}),
   defineField({name:'timing',title:'Timing label',type:'string',validation:r=>r.max(80)}),
   defineField({name:'introduction',title:'Introduction',type:'text',rows:5}),
   defineField({name:'topics',title:'Topics',type:'array',of:[{type:'string'}],validation:r=>r.max(8)}),
   defineField({name:'status',title:'Project status',type:'string',validation:r=>r.max(140)})
  ]}),
  defineField({name:'note',title:'Personal thank-you note',type:'text',rows:6}),
  defineField({name:'closing',title:'Closing message',type:'text',rows:4})
 ],
 preview:{select:{year:'year',title:'title',enabled:'enabled'},prepare:({year,title,enabled})=>({title:title||'Yearbook '+year,subtitle:(enabled?'Enabled':'Private draft')+' · '+year})}
});
