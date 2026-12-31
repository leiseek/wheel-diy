
/* =====================================================================
   CONFIG —— 示例产品数据，改这里即可（线上对应 wp-admin > WooCommerce >
   Refitial 定制器 的设置 + 产品基础价）
   - product.basePrice 基础价；options[].price 加价（美元）
   - options[].color 色卡颜色（握把/缝线/回正标靠它驱动预览）
   - options[].preview 预览类型：round/flat、alcantara/perf-leather/
     smooth-leather、gloss/matte、stripe-none、no-logo/logo/
     cover-alcantara/cover-leather、heating-on/heating-off
   ===================================================================== */
var CONFIG = {
 "product": {
  "title": "Carbon Fiber Steering Wheel",
  "fitment": "",
  "basePrice": 599,
  "currency": "$",
  "profile": "REF-OHC-03001"
 },
 "demoProfilePicker": true,
 "defaults": {
  "stitching-color": "orange",
  "stripe": "orange",
  "airbag-cover": "leather",
  "airbag-logo": "with-logo"
 },
 "noteEnabled": true,
 "steps": [
  {
   "key": "shape",
   "title": "Shape",
   "required": true,
   "options": [
    {
     "key": "round",
     "name": "Round",
     "price": 0,
     "preview": "round"
    },
    {
     "key": "flat-bottom",
     "name": "Flat Bottom",
     "price": 0,
     "preview": "flat"
    }
   ]
  },
  {
   "key": "grip-material",
   "title": "Grip Material",
   "required": true,
   "options": [
    {
     "key": "alcantara",
     "name": "Alcantara",
     "price": 0,
     "preview": "alcantara"
    },
    {
     "key": "perforated-leather",
     "name": "Perforated Leather",
     "price": 0,
     "preview": "perf-leather"
    },
    {
     "key": "smooth-leather",
     "name": "Smooth Leather",
     "price": 0,
     "preview": "smooth-leather"
    }
   ]
  },
  {
   "key": "grip-color",
   "title": "Grip Color",
   "required": true,
   "options": [
    {
     "key": "black",
     "name": "Black",
     "price": 0,
     "color": "#111111"
    },
    {
     "key": "blue",
     "name": "Blue",
     "price": 0,
     "color": "#1d4ed8"
    },
    {
     "key": "red",
     "name": "Red",
     "price": 0,
     "color": "#dc2626"
    },
    {
     "key": "grey",
     "name": "Grey",
     "price": 0,
     "color": "#9ca3af"
    },
    {
     "key": "white",
     "name": "White",
     "price": 0,
     "color": "#ffffff"
    },
    {
     "key": "yellow",
     "name": "Yellow",
     "price": 0,
     "color": "#facc15"
    },
    {
     "key": "orange",
     "name": "Orange",
     "price": 0,
     "color": "#FF5C00"
    }
   ]
  },
  {
   "key": "carbon-finish",
   "title": "Carbon Fiber Finish",
   "required": true,
   "options": [
    {
     "key": "glossy",
     "name": "Glossy",
     "price": 0,
     "preview": "gloss"
    },
    {
     "key": "matte",
     "name": "Matte",
     "price": 0,
     "preview": "matte"
    }
   ]
  },
  {
   "key": "stitching-color",
   "title": "Stitching Color",
   "required": true,
   "options": [
    {
     "key": "black",
     "name": "Black",
     "price": 0,
     "color": "#111111"
    },
    {
     "key": "white",
     "name": "White",
     "price": 0,
     "color": "#ffffff"
    },
    {
     "key": "red",
     "name": "Red",
     "price": 0,
     "color": "#dc2626"
    },
    {
     "key": "blue",
     "name": "Blue",
     "price": 0,
     "color": "#1d4ed8"
    },
    {
     "key": "yellow",
     "name": "Yellow",
     "price": 0,
     "color": "#facc15"
    },
    {
     "key": "orange",
     "name": "Orange",
     "price": 0,
     "color": "#FF5C00"
    },
    {
     "key": "grey",
     "name": "Grey",
     "price": 0,
     "color": "#9ca3af"
    },
    {
     "key": "green",
     "name": "Green",
     "price": 0,
     "color": "#16a34a"
    },
    {
     "key": "purple",
     "name": "Purple",
     "price": 0,
     "color": "#7c3aed"
    },
    {
     "key": "pink",
     "name": "Pink",
     "price": 0,
     "color": "#ec4899"
    }
   ]
  },
  {
   "key": "stripe",
   "title": "Stripe (12 o'clock)",
   "required": true,
   "options": [
    {
     "key": "none",
     "name": "None",
     "price": 0,
     "preview": "stripe-none"
    },
    {
     "key": "orange",
     "name": "Orange",
     "price": 0,
     "color": "#FF5C00"
    },
    {
     "key": "red",
     "name": "Red",
     "price": 0,
     "color": "#dc2626"
    },
    {
     "key": "blue",
     "name": "Blue",
     "price": 0,
     "color": "#1d4ed8"
    },
    {
     "key": "white",
     "name": "White",
     "price": 0,
     "color": "#ffffff"
    },
    {
     "key": "yellow",
     "name": "Yellow",
     "price": 0,
     "color": "#facc15"
    },
    {
     "key": "black",
     "name": "Black",
     "price": 0,
     "color": "#111111"
    }
   ]
  },
  {
   "key": "airbag-cover",
   "title": "Airbag Cover",
   "required": true,
   "options": [
    {
     "key": "leather",
     "name": "Nappa Leather",
     "price": 0,
     "preview": "cover-leather"
    },
    {
     "key": "alcantara",
     "name": "Alcantara",
     "price": 0,
     "preview": "cover-alcantara"
    }
   ]
  },
  {
   "key": "airbag-logo",
   "title": "Cover Emblem",
   "required": true,
   "options": [
    {
     "key": "without-logo",
     "name": "Without Logo",
     "price": 0,
     "preview": "no-logo"
    },
    {
     "key": "with-logo",
     "name": "With Logo",
     "price": 0,
     "preview": "logo"
    }
   ]
  },
  {
   "key": "heating",
   "title": "Heating Function",
   "required": true,
   "options": [
    {
     "key": "without-heating",
     "name": "Without Heating",
     "price": 0,
     "preview": "heating-off"
    },
    {
     "key": "with-heating",
     "name": "With Heating",
     "price": 120,
     "preview": "heating-on"
    }
   ]
  }
 ],
 "trust": [
  {
   "title": "Warranty",
   "body": "Every wheel is inspected and quality checked before it leaves our workshop. Warranty details are confirmed with your order — contact us and we will make it right if anything arrives damaged or defective."
  },
  {
   "title": "Returns",
   "body": "30-day returns on unused items in original condition. Because each wheel is made to order to your configuration, custom builds can be returned for quality issues — contact us first and we will arrange the next step."
  },
  {
   "title": "Delivery & What's Included",
   "body": "This preview shows the wheel as it might look installed. Control layouts vary by vehicle and trim. The factory airbag is not included. Check the product listing and confirm which switches and wiring are included or reused before ordering."
  },
  {
   "title": "Care Instructions",
   "body": "Wipe carbon fiber with a soft microfiber cloth. Brush Alcantara gently with a soft brush to lift the nap; clean leather with a damp cloth and condition occasionally. Avoid harsh solvents and prolonged direct sun when parked."
  }
 ]
};
