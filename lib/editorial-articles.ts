// Source registry. Article copy lives in guide-content.json.
import metadata from './guide-metadata.json' with {type:'json'};
export const editorialArticles=metadata.filter(article=>!article.original);
export const editorialSources:Record<string,{label:string;url:string}>={
  "almaTitanium": {
    "label": "Alma, Soprano Titanium",
    "url": "https://www.alma-soprano.com/"
  },
  "almaPlatinum": {
    "label": "Alma, Soprano ICE Platinum brochure",
    "url": "https://almalasers.com/wp-content/uploads/2026/02/PBSP17021601_06_Soprano_Platinum_B2B_Brochure_WEB.pdf"
  },
  "candelaGentle": {
    "label": "Candela, Gentle Pro series",
    "url": "https://candelamedical.com/products/gentle-pro-series/"
  },
  "cynosureApogee": {
    "label": "Cynosure, Apogee+",
    "url": "https://www.cynosure.com/product/apogee/"
  },
  "cynosureElite": {
    "label": "Cynosure, Elite iQ hair removal",
    "url": "https://www.cynosure.com/treatments/hair-removal/"
  },
  "cuteraHr": {
    "label": "Cutera, excel HR",
    "url": "https://cutera.com/uk-en/products/excel-hr/"
  },
  "lumenisLightSheer": {
    "label": "Lumenis, LightSheer QUATTRO",
    "url": "https://lumenis.com/aesthetics/products/lightsheer-quattro/"
  },
  "lutronicClarity": {
    "label": "Cynosure Lutronic, Clarity II",
    "url": "https://www.cynosure.com/product/clarity-ii/"
  },
  "lyntonExcelight": {
    "label": "Lynton, EXCELIGHT",
    "url": "https://lynton.co.uk/prod/excelight/"
  },
  "lyntonLumina": {
    "label": "Lynton, LUMINA training manual",
    "url": "https://lynton.co.uk/wp-content/uploads/2020/04/TM25_07-LUMINA-Training-Manual.pdf"
  },
  "lumenisM22": {
    "label": "Lumenis, M22 platform",
    "url": "https://lumenis.com/aesthetics/products/m22/"
  },
  "scitonBbl": {
    "label": "Sciton, BBL HEROic",
    "url": "https://sciton.com/bbl-heroic/"
  },
  "cynosurePico": {
    "label": "Cynosure, PicoSure Pro",
    "url": "https://www.cynosure.com/product/picosure-pro/"
  },
  "cuteraEnlighten": {
    "label": "Cutera UK, enlighten",
    "url": "https://cutera.com/uk-en/treatments/tattoo-removal-solutions/"
  },
  "quantaTattoo": {
    "label": "Quanta System, tattoo-removal platforms",
    "url": "https://www.quantasystem.com/landing-page/tattoo-removal/"
  },
  "asclepionPico": {
    "label": "Asclepion, PicoStar brochure",
    "url": "https://asclepion.com/wp-content/uploads/2025/01/Brochure_PicoStar_2024-10_EN.pdf"
  },
  "almaAccent": {
    "label": "Alma, Accent Prime",
    "url": "https://almalasers.com/product/accent-prime/"
  },
  "cuteraBody": {
    "label": "Cutera UK, truFlex",
    "url": "https://cutera.com/uk-en/products/truflex/"
  },
  "cuteraTru": {
    "label": "Cutera, truSculpt",
    "url": "https://cutera.com/us-en/products/trusculpt/"
  },
  "coolSafety": {
    "label": "CoolSculpting Elite, safety information",
    "url": "https://www.coolsculpting.com/content/dam/coolsculpting/pdf/CSC146039-v3_CoolSculpting_Elite_Full_Important_Safety_Information.pdf"
  },
  "btlNeo": {
    "label": "BTL UK, EMSCULPT NEO",
    "url": "https://neo.btl-aesthetics.co.uk/"
  },
  "btlExilis": {
    "label": "BTL, EXILIS Ultra 360",
    "url": "https://www.btlaesthetics.com.ph/exilis/"
  },
  "candelaVela": {
    "label": "Candela, VelaShape III brochure",
    "url": "https://marketing.candelamedical.com/rs/620-HCU-218/images/PB83217EN-CN_APAC_VelaShapeIII_Brochure_LRPDF_2019.pdf"
  },
  "merzUltherapy": {
    "label": "Merz Aesthetics, Ultherapy PRIME",
    "url": "https://merzaesthetics.com/news/merz-aesthetics-announces-the-launch-of-ultherapy-prime-platform-as-the-next-generation-of-nonsurgical-skin-lifting-treatments/"
  },
  "ukLocalRules": {
    "label": "Kingston Council, special treatments guidance",
    "url": "https://www.kingston.gov.uk/sites/default/files/2026-03/Special%20Treatments_Guidance%20for%20Applicants.pdf"
  },
  "mhraSafety": {
    "label": "MHRA, safe use of lasers and intense light sources",
    "url": "https://www.gov.uk/government/publications/guidance-on-the-safe-use-of-lasers-intense-light-source-systems-and-leds"
  },
  "assetFinance": {
    "label": "British Business Bank, understanding asset finance",
    "url": "https://www.british-business-bank.co.uk/business-guidance/guidance-articles/finance/what-is-asset-finance"
  },
  "icoRecords": {
    "label": "ICO, records management and security",
    "url": "https://ico.org.uk/for-organisations/advice-and-services/audits/data-protection-audit-framework/toolkits/accountability/records-management-and-security"
  },
  "aw3Listing": {
    "label": "Marketplace example, AW3 Schnelle Ultra",
    "url": "/laser-hair-removal-machines/aw3-schnelle-ultra-2024"
  },
  "tattooListing": {
    "label": "Marketplace example, Quirumed Q-Switched",
    "url": "/laser-tattoo-removal-machines/quirumed-q-switched-ndyag-2020"
  },
  "cynosureListing": {
    "label": "Marketplace example, Cynosure Revlite",
    "url": "/laser-tattoo-removal-machines/cynosure-revlite-palomar-alma-revlite-2009"
  },
  "iplListing": {
    "label": "Marketplace example, Ellipse Light SPT",
    "url": "/ipl-machines/ellipse-light-spt-2008"
  },
  "cosmedicoListing": {
    "label": "Marketplace example, Cosmedico Skinpulse",
    "url": "/ipl-machines/cosmedico-skinpulse-900-ipl-and-rf-cosmedico-2017"
  }
};
