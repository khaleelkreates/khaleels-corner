import {defineField,defineType} from 'sanity';

const hex = value => !value || /^#[0-9a-f]{6}$/i.test(value) || 'Use a six-digit colour such as #173D32.';
export const seasonalExperience = defineType({
 name:'seasonalExperience',title:'Seasonal greeting',type:'document',
 fields:[
  defineField({name:'enabled',title:'Enable seasonal greeting',type:'boolean',initialValue:false,description:'Publish with this switch on to show the ribbon during the dates below.'}),
  defineField({name:'heading',title:'Ribbon message',type:'string',initialValue:'Compliments of the season',validation:r=>r.required().max(90)}),
  defineField({name:'startDate',title:'Start date',type:'date',description:'Dates use Lagos time.',validation:r=>r.required()}),
  defineField({name:'endDate',title:'End date',type:'date',description:'The greeting stays visible through this date, Lagos time.',validation:r=>r.required().custom((value,context)=>!value||!context.document?.startDate||value>=context.document.startDate||'End date must be on or after the start date.')}),
  defineField({name:'background',title:'Ribbon background colour',type:'string',initialValue:'#173D32',validation:r=>r.required().custom(hex)}),
  defineField({name:'foreground',title:'Text colour',type:'string',initialValue:'#FAF7F0',description:'Text is adjusted automatically if contrast is too low.',validation:r=>r.required().custom(hex)}),
  defineField({name:'accent',title:'Accent colour',type:'string',initialValue:'#D4B272',validation:r=>r.required().custom(hex)}),
  defineField({name:'symbol',title:'Ribbon symbol',type:'string',initialValue:'sparkle',options:{list:[{title:'Sparkle',value:'sparkle'},{title:'Moon',value:'moon'},{title:'Gift',value:'gift'},{title:'Heart',value:'heart'},{title:'None',value:'none'}]}}),
  defineField({name:'animation',title:'Animation',type:'string',initialValue:'sparkles',options:{list:[{title:'None',value:'none'},{title:'Gentle sparkles',value:'sparkles'},{title:'Light snowfall',value:'snow'},{title:'Floating confetti',value:'confetti'}]}}),
  defineField({name:'greetingEnabled',title:'Add a greeting card',type:'boolean',initialValue:false,description:'Adds a button to open your message.'}),
  defineField({name:'greeting',title:'Greeting card message',type:'text',rows:5,hidden:({document})=>!document?.greetingEnabled,validation:r=>r.custom((value,context)=>!context.document?.greetingEnabled||!!value?.trim()||'Write a greeting or turn off the card.')}),
  defineField({name:'dismissible',title:'Allow visitors to dismiss the ribbon',type:'boolean',initialValue:true})
 ],
 preview:{select:{title:'heading',enabled:'enabled',start:'startDate'},prepare:({title,enabled,start})=>({title:title||'Seasonal greeting',subtitle:(enabled?'Enabled':'Off')+(start?' · '+start:'')})}
});
