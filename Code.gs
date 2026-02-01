
/**
 * STORE MADE - BACKEND v18.0 (FULL INTEGRATION)
 * Pattaya Technical College - Store Management System
 * ปรับปรุง: ระบบบันทึก Customers อัตโนมัติ และระบบจัดการ Products
 */

const PROPERTIES = PropertiesService.getScriptProperties();
const KEY_DB_ID = 'DB_SHEET_ID';
const ADMIN_KEY = '1234'; 

function createJsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function getDb() {
  const savedId = PROPERTIES.getProperty(KEY_DB_ID);
  let ss;
  try {
    ss = savedId ? SpreadsheetApp.openById(savedId) : SpreadsheetApp.getActiveSpreadsheet();
  } catch (e) {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  }
  checkAndInitSheets(ss);
  return ss;
}

/**
 * ตรวจสอบและสร้างชีตพร้อมหัวตารางหากยังไม่มี
 */
function checkAndInitSheets(ss) {
  const sheets = {
    'Customers': ['ID', 'Name', 'Email', 'Role', 'Phone', 'Created At'],
    'Products': ['ID', 'CafeID', 'Name', 'Price', 'Stock', 'Category', 'ImageURL'],
    'Orders': ['OrderID', 'CustomerName', 'Phone', 'Time', 'Status', 'Total', 'ItemsJSON', 'Timestamp']
  };

  for (let name in sheets) {
    if (!ss.getSheetByName(name)) {
      const sheet = ss.insertSheet(name);
      sheet.getRange(1, 1, 1, sheets[name].length).setValues([sheets[name]]).setFontWeight('bold');
    }
  }
}

function doGet(e) {
  const action = e.parameter.action;
  const key = e.parameter.key;
  const ss = getDb();

  if (action === 'getPublicQueue') {
    const sheet = ss.getSheetByName('Orders');
    if (!sheet) return createJsonResponse([]);
    const activeStatuses = ['รอดำเนินการ', 'กำลังเตรียม', 'พร้อมรับ'];
    const data = sheet.getDataRange().getDisplayValues().slice(1)
      .filter(row => activeStatuses.includes(row[4]))
      .map(row => ({ id: row[0], customer: row[1], status: row[4] }));
    return createJsonResponse(data);
  }

  if (key === ADMIN_KEY) {
    if (action === 'getProducts') return createJsonResponse(ss.getSheetByName('Products').getDataRange().getDisplayValues().slice(1));
    if (action === 'getOrders') return createJsonResponse(ss.getSheetByName('Orders').getDataRange().getDisplayValues().slice(1));
  }

  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Store Made - PTC')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no');
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return createJsonResponse({ success: false, message: "No data received" });
    }

    const postData = JSON.parse(e.postData.contents);
    const action = postData.action;
    const ss = getDb();

    // --- Login & Customer Management ---
    if (action === 'login') {
      const customerSheet = ss.getSheetByName('Customers');
      const data = customerSheet.getDataRange().getValues();
      const phone = postData.phone.toString().trim();
      let found = false;

      // ตรวจสอบว่ามีลูกค้าคนนี้หรือยัง (เช็คจากเบอร์โทร)
      for (let i = 1; i < data.length; i++) {
        if (data[i][4].toString() === phone) {
          found = true;
          break;
        }
      }

      // ถ้าไม่พบ ให้บันทึกเป็นลูกค้าใหม่
      if (!found) {
        customerSheet.appendRow([
          'CUS-' + Date.now(),
          postData.name,
          '', // Email
          'CUSTOMER',
          phone,
          new Date().toISOString()
        ]);
      }

      return createJsonResponse({
        success: true,
        user: { 
          id: 'user-' + Date.now(), 
          firstName: postData.name, 
          phone: phone, 
          role: "CUSTOMER" 
        }
      });
    }
    
    if (action === 'searchOrders') {
      return createJsonResponse(getOrdersByCustomer(ss, postData.identifier));
    }

    // --- Admin Actions (Check Key) ---
    if (postData.key !== ADMIN_KEY) {
      return createJsonResponse({ success: false, message: "Unauthorized" });
    }

    switch(action) {
      case 'saveOrder':
        const orderSheet = ss.getSheetByName('Orders');
        const d = postData.data;
        orderSheet.appendRow([
          d.id, d.userName, d.userPhone, d.pickupTime, d.status, d.totalPrice, 
          JSON.stringify(d.items), new Date().toISOString()
        ]);
        return createJsonResponse({ success: true });

      case 'saveProduct':
        const pSheet = ss.getSheetByName('Products');
        const pData = pSheet.getDataRange().getValues();
        const product = postData.product;
        let pFound = false;

        // ถ้ามี ID เดิมให้ทำการ Update
        for (let i = 1; i < pData.length; i++) {
          if (String(pData[i][0]) === String(product.id)) {
            pSheet.getRange(i + 1, 1, 1, 7).setValues([[
              product.id, product.cafeId || 'c1', product.name, product.price, 
              product.stock, product.category, product.imageUrl
            ]]);
            pFound = true;
            break;
          }
        }

        // ถ้าไม่มีให้ทำการ Append ใหม่
        if (!pFound) {
          const newId = product.id || 'P-' + Date.now();
          pSheet.appendRow([
            newId, product.cafeId || 'c1', product.name, product.price, 
            product.stock, product.category, product.imageUrl
          ]);
        }
        return createJsonResponse({ success: true });

      case 'updateOrderStatus':
        const oSheet = ss.getSheetByName('Orders');
        const oRows = oSheet.getDataRange().getValues();
        for (let i = 1; i < oRows.length; i++) {
          if (String(oRows[i][0]) === String(postData.orderId)) {
            oSheet.getRange(i + 1, 5).setValue(postData.status);
            return createJsonResponse({ success: true });
          }
        }
        return createJsonResponse({ success: false });

      case 'adjustStock':
        const stSheet = ss.getSheetByName('Products');
        const stData = stSheet.getDataRange().getValues();
        for (let i = 1; i < stData.length; i++) {
          if (String(stData[i][0]) === String(postData.productId)) {
            const currentStock = Number(stData[i][4]);
            stSheet.getRange(i + 1, 5).setValue(currentStock + postData.amount);
            return createJsonResponse({ success: true });
          }
        }
        return createJsonResponse({ success: false });

      case 'connectDatabase':
        const match = postData.url.match(/[-\w]{25,}/);
        if (match) {
          PROPERTIES.setProperty(KEY_DB_ID, match[0]);
          return createJsonResponse({ success: true });
        }
        return createJsonResponse({ success: false });

      default:
        return createJsonResponse({ success: false, message: "Action not found" });
    }
  } catch (err) {
    return createJsonResponse({ success: false, message: err.toString() });
  }
}

function getOrdersByCustomer(ss, identifier) {
  try {
    const sheet = ss.getSheetByName('Orders');
    if (!sheet) return [];
    const data = sheet.getDataRange().getDisplayValues();
    const target = identifier.toString().trim().toLowerCase();
    return data.slice(1)
      .filter(row => {
        const customerName = (row[1] || "").toLowerCase();
        const customerPhone = (row[2] || "");
        return customerName.includes(target) || customerPhone === target;
      })
      .map(row => {
        let items = [];
        try {
          const rawItems = row[6];
          if (rawItems && (rawItems.startsWith('[') || rawItems.startsWith('{'))) {
            const parsed = JSON.parse(rawItems);
            items = Array.isArray(parsed) ? parsed : [parsed];
          } else {
            items = [{ productName: rawItems || "รายการอาหาร", quantity: 1, price: 0 }];
          }
        } catch (err) { items = []; }
        return {
          id: row[0], userName: row[1], userPhone: row[2], pickupTime: row[3],
          status: row[4], total: row[5], items: items, createdAt: row[7]
        };
      }).reverse();
  } catch (e) { return []; }
}
