/* Packing Pal — starter lists and the common-items library.
   Starter lists are only used the very first time a household is set up; after that everything is editable in the app.
   The library feeds the "add" suggestions, and every name here has a Grok voice recording. */
window.PP_SEED = {
  blocks: [
    {id:'essentials', name:'Everyday essentials', icon:'👜', items:['Phone','Keys','Wallet or purse','Glasses','Medication']},
    {id:'boys', name:"Boys' basics", icon:'🧒', items:['Snacks','Drinks bottles','Spare clothes','Wet wipes','Tissues','Plasters','Kids\' tablets and chargers','Headphones','Coats']},
    {id:'overnight', name:'Overnight', icon:'🌙', items:['Pyjamas','Toothbrush and toothpaste','Wash bag','Change of clothes','Underwear and socks','Phone charger','Hairbrush','Slippers']}
  ],
  occasions: [
    {id:'shopping', name:'Shopping day', icon:'🛒', includes:['essentials'], items:['Shopping bags','Shopping list','Loyalty cards','Trolley coin','Coat and umbrella']},
    {id:'max', name:'Max child-minding', icon:'🧸', includes:['essentials','boys'], items:['Car seat','A favourite toy']},
    {id:'billy', name:'Billy child-minding', icon:'⚽', includes:['essentials','boys'], items:['Car seat','A favourite toy']},
    {id:'both', name:'Max & Billy child-minding', icon:'👦', includes:['essentials','boys'], items:['Two car seats','Games to share']},
    {id:'sues', name:"Couple of days at Sue's", icon:'🏡', includes:['essentials','overnight'], items:['Gift for Sue','Coat and umbrella','Comfy shoes','House keys left with a neighbour']}
  ]
};
window.PP_LIBRARY = [
  'Sun cream','Sunglasses','Sun hat','Umbrella','Coat','Raincoat','Hat','Gloves','Scarf','Wellies','Walking boots','Trainers',
  'Water bottle','Flask','Sandwiches','Packed lunch','Fruit','Crisps','Biscuits','Sweets','Juice cartons','Cool bag',
  'Car keys','House keys','Bank card','Cash','Bus pass','Blue badge','Parking app','Driving licence','Passport',
  'Reading glasses','Hearing aids','Spare batteries','Power bank','Charging cable','Laptop','Tablet','Kindle','Book','Magazine','Notebook and pen',
  'Paracetamol','Inhaler','Prescription','Hand gel','Face masks','First aid kit','Antihistamines','Lip balm','Hand cream',
  'Toothbrush','Toothpaste','Shampoo','Deodorant','Razor','Make-up bag','Towel','Swimming costume','Swimming trunks','Goggles',
  'Nappies','Change bag','Baby wipes','Dummy','Bottles','Bib','Pushchair','Booster seat','Car seat',
  'Colouring books','Crayons','Lego','Football','Scooter','Bike helmet','Board games','Playing cards','Teddy','Blanket','Pillow',
  'School bag','School uniform','PE kit','Reading book','Homework','Lunch box',
  'Shopping bags','Shopping list','Bags for life','Coupons','Receipts','Returns','Parcel to post','Letters to post',
  'Dog lead','Dog treats','Poo bags','Dog bowl','Cat food',
  'Present','Birthday card','Flowers','Bottle of wine','Chocolates',
  'Jumper','Fleece','Shorts','T-shirts','Jeans','Smart outfit','Dressing gown','Spare socks','Pants',
  'Picnic blanket','Camping chairs','Torch','Plug adapter','Extension lead','Earplugs','Eye mask',
  'Bin bags','Kitchen roll','Tissues','Wet wipes','Snacks','Drinks','Medication','Glasses','Phone','Keys','Wallet','Purse'
];
