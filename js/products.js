/*
  Shamim Zaki catalog. Read from the WhatsApp catalog on 19 Dec 2026.
  Each row: [name, price in PKR, category, photo, optional note]
  Order matches "All items" in the WhatsApp catalog, so SZ-001 is the first item there.

  Categories: G gents watches, L ladies watches, S smart watches,
              D sports and digital, E earbuds and audio, A accessories

  Photos: the short key points at images/products/<file>.jpg (see PHOTOS below).
  To use a real product photo, save it as images/products/SZ-001.jpg (same code as
  the product) and put the code in the photo slot, for example 'SZ-001'.
  'none' in the photo slot shows a "photo on WhatsApp" tile, so no two products share a photo.
*/
const PHOTOS = {
  g1: 'gents-1', g2: 'gents-2', g3: 'gents-3', g4: 'gents-4', g5: 'gents-5', g6: 'gents-6', g7: 'gents-7', g8: 'gents-8',
  l1: 'ladies-1', l2: 'ladies-2', l3: 'ladies-3', l4: 'ladies-4', l5: 'ladies-5', l6: 'ladies-6', l7: 'ladies-7', l8: 'ladies-8',
  s1: 'smart-1', s2: 'smart-2', s3: 'smart-3', s4: 'smart-4', s5: 'smart-5',
  d1: 'digital-1', d2: 'digital-2', d3: 'digital-3', d4: 'digital-4',
  e1: 'earbuds-1', e2: 'earbuds-2', e3: 'earbuds-3', e4: 'earbuds-4', e5: 'earbuds-5', e6: 'earbuds-6',
  n1: 'neckband-1', c1: 'cable-1', c2: 'cable-2', c3: 'cable-3',
  ch: 'charger-1', usb: 'usb-1', mouse: 'mouse-1', trim: 'trimmer-1', light: 'lighter-1',
  bag: 'bag-1', belt: 'belt-1', fab: 'fabric-1',
};

const CATEGORIES = [
  { id: 'G', label: 'Gents watches', photo: 'g5' },
  { id: 'L', label: 'Ladies watches', photo: 'l1' },
  { id: 'S', label: 'Smart watches', photo: 's1' },
  { id: 'D', label: 'Sports and digital', photo: 'd2' },
  { id: 'E', label: 'Earbuds and audio', photo: 'e4' },
  { id: 'A', label: 'Accessories', photo: 'c1' },
];

const RAW_PRODUCTS = [
  null, // SZ-001 removed (X8 single ear earbud). Keep this slot so the other codes do not shift.
  ['X15 TWS Bluetooth earbuds Gamer', 1250, 'E', 'SZ-002'],
  null, // SZ-003 removed (Ladies fancy rose gold watch), had no photo of its own.
  ['Ladies fashion watch', 1250, 'L', 'SZ-004'],
  ['Geneva watch with date', 1850, 'G', 'g1'],
  ['Original Acer OHR501 Bluetooth earbuds', 2550, 'E', 'SZ-006'],
  ['M28 TWS Bluetooth earbuds', 1350, 'E', 'SZ-007'],
  ['Gents original North watch', 3200, 'G', 'SZ-008'],
  ['Ladies watch silver', 1250, 'L', 'SZ-009'],
  ['Original Lenovo LP19 Bluetooth earbuds', 2550, 'E', 'SZ-010'],
  null, // SZ-011 removed (Ladies watch small golden), had no photo of its own.
  null, // SZ-012 removed (Original Onola quartz watch with original box), had no photo of its own.
  ['Ladies strap watch', 1250, 'L', 'SZ-013'],
  ['Ladies strap watch white color', 1050, 'L', 'SZ-014'],
  ['Original Asus Adol AS-172 Bluetooth earbuds', 2550, 'E', 'SZ-015'],
  ['i8 Pro Max smart watch', 1450, 'S', 'SZ-016'],
  ['Sports watch digital', 1250, 'D', 'SZ-017'],
  null, // SZ-018 removed (Original OFNS dual time watch), had no photo of its own.
  ['Pro 60 TWS Bluetooth earbuds', 1550, 'E', 'SZ-019'],
  ['Ladies fashion watch for women', 1250, 'L', 'SZ-020'],
  ['M10 TWS Bluetooth earbuds with power bank', 1050, 'E', 'SZ-021'],
  null, // SZ-022 removed (Gents original quartz watch golden), had no photo of its own.
  ['Gents original MSTLANQ quartz watch with date', 2850, 'G', 'SZ-023'],
  ['Ultra 10 smart watch big dial', 1650, 'S', 'SZ-024'],
  null, // SZ-025 removed (Rechargeable Bluetooth mouse), had no photo of its own.
  ['3 in 1 charging cable 6A/100W super charge', 550, 'A', 'c1', 'Android, Type C and iPhone'],
  ['Gents original heavy watch', 2850, 'G', 'SZ-027'],
  ['Gents original Oruss quartz watch', 2050, 'G', 'SZ-028'],
  ['Gents fancy quartz watch', 2250, 'G', 'SZ-029'],
  ['Sports watch digital', 1250, 'D', 'SZ-030'],
  ['Ladies original Oruss watch for women', 2050, 'L', 'SZ-031'],
  ['Original Onola watch quartz with original box', 1850, 'G', 'SZ-032'],
  ['Original Dfarno heavy watch', 2850, 'G', 'SZ-033'],
  ['Men and women original Poedagar watch quartz day and date', 2250, 'G', 'SZ-034'],
  ['Sports watch digital', 1250, 'D', 'SZ-035'],
  ['Gents original heavy watch', 2850, 'G', 'SZ-036'],
  ['Gents original Va Va Voom quartz watch', 2550, 'G', 'SZ-037'],
  ['Original Dfarno heavy watch', 2850, 'G', 'SZ-038'],
  ['Ladies original Oruss watch for women', 2050, 'L', 'SZ-039'],
  ['Ladies fancy silver watch', 1250, 'L', 'SZ-040'],
  ['X9 Ultra smart watch black strap', 3500, 'S', 'SZ-041'],
  ['X9 Ultra smart watch', 2500, 'S', 'SZ-042'],
  ['Sports watch digital', 1250, 'D', 'SZ-043'],
  ['Original Va Va Voom quartz day and date', 3200, 'G', 'SZ-044'],
  ['Ladies watch round', 1550, 'L', 'SZ-045'],
  ['S100 7 in 1 smart watch', 2050, 'S', 'SZ-046'],
  ['Gents original Liandu watch day and date quartz', 2150, 'G', 'SZ-047'],
  null, // SZ-048 removed (Ladies watch silver), had no photo of its own.
  ['Sports watch digital', 1250, 'D', 'SZ-049'],
  ['Original Sanda dual time watch', 2850, 'D', 'SZ-050'],
  ['T900 Pro Max smart watch', 1650, 'S', 'SZ-051'],
  ['Gents fancy watch quartz', 2250, 'G', 'SZ-052'],
  ['Rechargeable kitchen lighter', 450, 'A', 'SZ-053'],
  ['Sports watch digital', 1250, 'D', 'SZ-054'],
  ['Original sports analog and digital watch', 2050, 'D', 'SZ-055'],
  ['Black Aura watch Arabic', 1050, 'G', 'SZ-056'],
  ['Original smart watch round full touch', 3200, 'S', 'SZ-057'],
  ['Sports watch digital', 1250, 'D', 'SZ-058'],
  ['Original sports watch analog and digital fancy', 2550, 'D', 'SZ-059'],
  ['Ladies original Oruss watch', 2050, 'L', 'SZ-060'],
  ['Ladies fashion watch', 1250, 'L', 'SZ-061'],
  ['Ultra 10 smart watch big dial', 1650, 'S', 'SZ-062'],
  ['TWS N35 Bluetooth earbuds', 1450, 'E', 'SZ-063'],
  ['Sports watch digital', 1250, 'D', 'SZ-064'],
  ['Men and women fancy watch', 1850, 'G', 'SZ-065'],
  ['Shoulder bag gray color', 650, 'A', 'SZ-066'],
  ['Ladies watch silver round', 1250, 'L', 'SZ-067'],
  ['Gents fancy quartz watch', 2250, 'G', 'SZ-068'],
  ['4 ports fast charger USB and Type C', 850, 'A', 'SZ-069'],
  ['Sports watch digital', 1250, 'D', 'SZ-070'],
  ['Original Kemei KM-1256 hair trimmer', 2850, 'A', 'SZ-071'],
  ['Original Dfarno heavy watch', 2850, 'G', 'SZ-072'],
  ['Sports watch big', 1250, 'D', 'SZ-073'],
  ['i7 smart watch', 1450, 'S', 'SZ-074'],
  ['Men and women original Zhpeer quartz watch unisex', 1550, 'G', 'SZ-075'],
  ['Gents original Va Va Voom quartz watch', 2550, 'G', 'SZ-076'],
  ['Original Va Va Voom quartz watch', 3200, 'G', 'SZ-077'],
  ['Original Tomi watch strap', 2050, 'G', 'SZ-078'],
  ['Original Smael dual time watch', 2850, 'D', 'SZ-079'],
  ['Gents cotton khaddar summer wear', 1250, 'A', 'SZ-080'],
  ['JR10 Bluetooth earbuds', 1450, 'E', 'SZ-081'],
  ['Gents original Oruss quartz watch', 2050, 'G', 'SZ-082'],
  ['Original Oruss ladies watch with original box', 2050, 'L', 'SZ-083'],
  ['Gents original strap watch', 1550, 'G', 'SZ-084'],
  ['Gents original Rolax model', 2050, 'G', 'SZ-085'],
  ['T8 TWS Bluetooth earbuds', 1350, 'E', 'SZ-086'],
  ['Neck band Bluetooth hands free', 950, 'E', 'SZ-087'],
  ['T900 Pro Max', 1450, 'S', 'SZ-088'],
  ['Original Sanda sports dual time watch', 2850, 'D', 'SZ-089'],
  null, // SZ-090 removed (Sports watch digital, Rs 1250, had only a stock photo).
  ['New X10 TWS Bluetooth earbuds with power bank', 1250, 'E', 'SZ-091'],
  null, // SZ-092 removed (Original Black Aura Arabic watch with original box, Rs 1550), merged into SZ-056.
  ['Original heavy watch with original box', 2850, 'G', 'SZ-093'],
  ['Fashion digital watch', 950, 'D', 'SZ-094'],
  null, // SZ-095 removed (Sports watch digital, Rs 1250, had only a stock photo).
  ['Ladies golden watch', 1250, 'L', 'SZ-096'],
  ['Original Poedagar quartz watch day and date', 3200, 'G', 'SZ-097'],
  null, // SZ-098 removed (Sports watch digital, Rs 1250, had only a stock photo).
  ['Gents original Oruss watch day and date', 2050, 'G', 'SZ-099'],
  null, // SZ-100 removed (Original Onola watch quartz), had no photo of its own.
  ['Pro 6 earbuds white and black color', 950, 'E', 'e6'],
  ['Watch 8 smart watch', 1250, 'S', 'SZ-102'],
  ['Original Modaiya watch quartz with date', 1650, 'G', 'SZ-103'],
  ['S8 Ultra smart watch', 1500, 'S', 'SZ-104'],
  ['Ladies original Oruss watch for women', 2050, 'L', 'SZ-105'],
  ['Original Wokai watch strap', 1250, 'G', 'SZ-106'],
  ['JR63 ear clip Bluetooth earbuds neck band', 1350, 'E', 'SZ-107'],
  ['Original Pin Time heavy watch with original box', 3200, 'G', 'SZ-108'],
  ['Gents original heavy watch', 2850, 'G', 'SZ-109'],
  ['Gents original Va Va Voom quartz watch', 2550, 'G', 'SZ-110'],
  ['Ladies watch golden fancy', 1250, 'L', 'SZ-111'],
  ['New sports watch big analog and digital', 2550, 'D', 'SZ-112'],
  ['Original sports watch Smael brand', 1850, 'D', 'SZ-113'],
  ['Gents original Lanwcis quartz watch day and date', 2050, 'G', 'SZ-114'],
  ['Original Kingston USB 256 GB', 6500, 'A', 'SZ-115'],
  ['Ladies fashion watch', 1250, 'L', 'SZ-116'],
  ['Air 31 Bluetooth earbuds', 1050, 'E', 'SZ-117'],
  ['S20 TWS Bluetooth earbuds', 1350, 'E', 'SZ-118'],
  ['Ladies original watch', 2050, 'L', 'SZ-119'],
  ['4 in 1 charging cable', 550, 'A', 'SZ-120', '2 Micro, 1 Type C, 1 iPhone'],
  ['Ladies original Skmei dual time watch', 2850, 'L', 'SZ-121'],
  ['JR10 Bluetooth earbuds', 1450, 'E', 'SZ-122'],
  ['Ladies fashion watch', 1250, 'L', 'SZ-123'],
  ['Ladies fashion watch', 1250, 'L', 'SZ-124'],
  ['Original Va Va Voom quartz watch', 3250, 'G', 'SZ-125'],
  ['F9 earbuds with power bank', 1050, 'E', 'SZ-126'],
  null, // SZ-127 removed (Ladies fashion watch), had no photo of its own.
  ['Ladies watch rose gold', 1250, 'L', 'SZ-128'],
  ['Y30 TWS Bluetooth earbuds', 950, 'E', 'SZ-129'],
  ['Ladies original Poedagar watch', 3200, 'L', 'SZ-130'],
  null, // SZ-131 removed (Ladies fancy golden watch), had no photo of its own.
  ['Original heavy watch golden', 3200, 'G', 'SZ-132'],
  ['Ladies original Dfarno watch for women', 1850, 'L', 'SZ-133'],
  ['Ladies watch fancy model', 1550, 'L', 'SZ-134'],
  ['Pro 70 TWS Bluetooth earbuds', 1400, 'E', 'SZ-135'],
  null, // SZ-136 removed (Original China canvas nylon belt), had no photo of its own.
  ['Original sports analog and digital watch', 2050, 'D', 'SZ-137'],
  ['Gents original Oruss watch day and date quartz', 2050, 'G', 'SZ-138'],
  ['3 in 1 Essager 3A charging cable', 550, 'A', 'c2', 'Android, Type C and iPhone'],
  null, // SZ-140 removed (Ladies original Oruss watch), had no photo of its own.
  null, // SZ-141 removed (Original heavy watch golden), had no photo of its own.
  ['Sports watch digital', 1250, 'D', 'SZ-142', 'Black'],
  ['Sports watch digital', 1250, 'D', 'SZ-143', 'Army green'],
  ['Original Dfarno heavy watch', 2850, 'G', 'SZ-144'],
  ['Gents original quartz watch', 2850, 'G', 'SZ-145'],
];

const PRODUCTS = RAW_PRODUCTS.map((row, i) => { if (!row) return null; const [name, price, cat, photo, note] = row; return {
  code: 'SZ-' + String(i + 1).padStart(3, '0'),
  name, price, cat, note: note || '',
  img: photo === 'none' ? '' : 'images/products/' + (PHOTOS[photo] || photo) + '.jpg',
}; }).filter(Boolean);
