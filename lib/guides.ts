import {editorialArticles,type Article} from './editorial-articles.ts';
import {editorialAddenda} from './editorial-addenda.ts';

const legacyGuides=[
 {slug:'how-to-buy-a-pre-owned-cosmetic-laser-safely',tag:'BUYING',title:'How to check a used cosmetic laser before buying',subtitle:'How to approach a pre-owned cosmetic laser purchase.',image:'aw3-detail',sections:[['Define your requirements','Write down the exact equipment configuration your clinic needs. A familiar model name alone does not establish that a particular machine has the right handpieces, options or support.'],['Check the machine and seller','Ask for the model and serial-number details, recent photographs and evidence of ownership. Compare the information across the listing and documentation.'],['Review the records',"Request dated servicing and repair reports, current usage readings and an itemized accessory list. Record anything the seller cannot confirm."],['See the equipment','Arrange a demonstration with a competent operator. Discuss known faults and photograph the agreed condition.'],['Agree the handover','Put the machine identity, included items, price and collection arrangements in writing. Confirm support and transport responsibilities before committing.']]},
 {slug:'purchasing-a-second-hand-laser-machine',tag:'COMPARING',title:'How to compare second-hand laser machines',subtitle:'A practical shortlist for comparing used machines.',image:'ellipse',sections:[['Compare like with like','Match the manufacturer, model, year and installed configuration. Two listings in the same category may include very different equipment.'],['Separate facts from assumptions',"A photograph may show accessories that are not included. Ask for an itemized list rather than relying on an image or a brochure."],['Understand ongoing costs','Ask the manufacturer or service provider about support, consumables and parts availability for the exact model.'],['Keep a comparison record','Note each asking price, usage reading, disclosed fault and missing document. Use the same questions for each seller.'],['Choose the next question',"A lower price does not explain the machine's history. Identify the unanswered question that matters most before arranging a viewing."]]},
 {slug:'how-to-sell-your-laser-machine',tag:'SELLING',title:'How to prepare your laser machine for sale',subtitle:'Gather photographs, service records and an accurate equipment list.',image:'vcombo',sections:[['Gather the records','Collect the model details, serial number, service reports and current usage reading. Be clear about any missing documents.'],['Show the actual machine','Photograph the whole machine, controls, handpieces and accessories in good light. Include close-ups of wear and known faults.'],['Describe what is included',"List the precise configuration and each accessory being sold. Do not assume every optional feature in a manufacturer's brochure is installed."],['Set the asking price','Compare similar equipment, taking account of age, condition, usage and included items. Asking prices are not evidence of completed sale values.'],['Prepare for enquiries','Keep photographs and documents ready. Agree demonstration, collection and handover arrangements directly with the buyer.']]},
 {slug:'maintaining-and-servicing-your-laser-machines-best-practices',tag:'OWNERSHIP',title:'Laser machine maintenance and service records',subtitle:'Good records support ownership and a future sale.',image:'aw3-record',sections:[['Start with the exact manual',"Use the manufacturer's instructions and service schedule for your model. A generic checklist cannot replace them."],['Record use and faults','Keep usage readings, error messages, service dates and parts replacements together. A consistent log helps a qualified technician investigate changes.'],['Keep maintenance boundaries clear',"Only carry out tasks authorized for the operator. Internal servicing and repairs belong with trained, authorized professionals."],['Retain the documents','Store service reports, manuals and invoices for replacement components. Check that they identify the correct machine.'],['Prepare the handover','When selling, identify which documents will accompany the machine. Let the buyer review the records alongside the physical condition.']]}
];

const legacyKeywords=[
  'Buy a used cosmetic laser safely',
  'Second-hand laser machine buying guide',
  'Sell your laser machine',
  'Laser machine maintenance and servicing'
];

const editorialOrder=[
  'laser-hair-removal-machine-cost-uk','best-professional-laser-hair-removal-machines',
  'ipl-vs-laser-hair-removal-machines','used-cosmetic-laser-machine-valuation',
  'best-professional-tattoo-removal-machines','professional-tattoo-removal-machine-cost',
  'picosecond-vs-q-switched-lasers-tattoo-removal','diode-vs-alexandrite-vs-ndyag-lasers',
  'new-vs-used-vs-refurbished-laser-machines','best-professional-ipl-machines',
  'professional-ipl-machine-cost','best-aesthetic-laser-machine-brands',
  'alma-soprano-ice-vs-platinum-vs-titanium','lynton-excelight-vs-lumina',
  'are-multifunctional-aesthetic-machines-worth-buying','best-body-contouring-machines-for-clinics',
  'hifu-vs-radiofrequency-skin-tightening-machines','laser-hair-removal-machine-roi-calculation',
  'buying-vs-leasing-aesthetic-laser-equipment','sell-aesthetic-equipment-clinic-closing'
];

export const guides:Article[]=[
  ...editorialArticles.slice().sort((a,b)=>editorialOrder.indexOf(a.slug)-editorialOrder.indexOf(b.slug)).map(article=>({...article,publishedAt:'2026-11-24',sections:[...article.sections,...(editorialAddenda[article.slug]??[])]})),
  ...legacyGuides.map((guide,index)=>({...guide,keyword:legacyKeywords[index],sources:[],original:true,sections:guide.sections.map(([title,body])=>[title,body] as [string,string])}))
];
