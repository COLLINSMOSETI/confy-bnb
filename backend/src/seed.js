const db = require('./db');
const listings = [
 ["Nanyuki Muthaiga Area 2bdr","Laikipia","Muthaiga area",6000,["WiFi","Parking"],"https://bnb.co.ke/"],
 ["Modern, Upscale & Spacious Studio in Nairobi","Nairobi","Kilimani · Near Yaya Center",4500,["WiFi","Parking","Pool"],"https://bnb.co.ke/"],
 ["Shangri-La Residency Westlands","Nairobi","Westlands",6000,["WiFi","Parking"],"https://bnb.co.ke/"],
 ["Leila Stays Bamburi","Mombasa","Bamburi",1700,[], "https://bnb.app.ke/stays"],
 ["Mexican Homes | Affordable Luxury 1-Bedroom","Kiambu","Waiyaki Way",2250,[], "https://bnb.app.ke/stays"],
 ["JRS Signature Homes","Kiambu","Ruiru Bypass",2000,[], "https://bnb.app.ke/stays"],
 ["Bed Sitter in Utawala","Nairobi","Utawala",2100,[], "https://bnb.app.ke/stays"],
 ["Two Bedroom in Utawala","Nairobi","Utawala",4400,[], "https://bnb.app.ke/stays"],
 ["One Bedroom in Kamakis","Kiambu","Kamakis",2000,[], "https://bnb.app.ke/stays"],
 ["Msambweni Bnb","Kwale","Msambweni",2000,[], "https://bnb.app.ke/stays"],
 ["Best Studio BnB in Nyali, 5 Minutes to the Beach","Mombasa","Nyali",2100,[], "https://bnb.app.ke/stays"],
 ["Mombasa 3 Bedroom A5","Mombasa","Nyali",11000,[], "https://tkadventures.co.ke/airbnbs/"],
 ["Nanyuki 5 Bedroom A1","Laikipia","Nanyuki",25000,[], "https://tkadventures.co.ke/airbnbs/"],
 ["Diani 2 Bedroom A6","Kwale","Diani",10000,[], "https://tkadventures.co.ke/airbnbs/"],
 ["Naivasha 1 Bedroom A1","Nakuru","Naivasha",4000,[], "https://tkadventures.co.ke/airbnbs/"],
 ["Watamu 2 Bedroom A2","Kilifi","Watamu",13000,[], "https://tkadventures.co.ke/airbnbs/"],
 ["Nakuru 1 Bedroom A2","Nakuru","Nakuru",5000,[], "https://tkadventures.co.ke/airbnbs/"],
 ["Malindi 2 Bedroom A2","Kilifi","Malindi",12000,[], "https://tkadventures.co.ke/airbnbs/"],
 ["BULLEYS B&B","Kiambu","Thika Township",2800,[], "https://www.yetubnb.com/"],
 ["PAMHOK HOMES BNB THIKA","Kiambu","Thika Road",3000,[], "https://www.yetubnb.com/"],
 ["GREYWOOD BNB","Kisumu","Kisumu CBD",2300,[], "https://www.yetubnb.com/"],
 ["RESTNEST AIRBNB","Kisumu","Kisumu",5000,[], "https://zamiistay.org/"],
 ["Zarafa House","Kwale","Diani Beach",None,[], "https://www.booking.com/"],
 ["Khweza Bed & Breakfast Nairobi","Nairobi","Ngara",None,[], "https://www.khwezabedandbreakfast.com/"]
];
const insert = db.prepare(`INSERT INTO bnbs(name,county,area,priceKES,amenities,sourceUrl,description)
 VALUES(?,?,?,?,?,?,?)`);
const exists = db.prepare('SELECT id FROM bnbs WHERE name=? AND area=?');
const tx = db.transaction(() => {
 for (const x of listings) if (!exists.get(x[0],x[2])) insert.run(x[0],x[1],x[2],x[3],JSON.stringify(x[4]),x[5], 'Publicly listed accommodation example. Confirm current rates, facilities and booking details with the host.');
});
tx();
