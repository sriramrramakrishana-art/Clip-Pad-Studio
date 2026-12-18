export const MEGA_MENU_CATEGORIES = [
  {
    id: 'ai-image',
    label: 'AI Image',
    tools: [
      { id: 'bg-remover', name: 'Background Remover', desc: 'Remove background in 1 click (Free AI)', badge: 'HOT' },
      { id: 'batch-studio', name: 'Batch Photo Studio', desc: 'Process up to 10,000 images at once', badge: 'NEW' },
      { id: 'magic-eraser', name: 'Magic Eraser', desc: 'Erase unwanted objects & blemishes', badge: null },
      { id: 'image-upscaler', name: 'AI Image Upscaler', desc: 'Enhance resolution & sharpness', badge: null },
      { id: 'photo-enhancer', name: 'AI Photo Enhancer', desc: 'Auto-correct lighting, contrast & color', badge: null },
      { id: 'face-retouch', name: 'Portrait Retouch', desc: 'Smooth skin & studio lighting', badge: null },
      { id: 'image-cropper', name: 'Smart Crop & Resize', desc: 'Preset aspect ratios for social & web', badge: null },
      { id: 'format-converter', name: 'Format Converter', desc: 'Convert PNG, JPG, WebP in bulk', badge: null },
    ],
  },
  {
    id: 'ai-video',
    label: 'AI Video',
    tools: [
      { id: 'video-bg-remove', name: 'Video Frame Extractor', desc: 'Extract & clean frames from video', badge: 'NEW' },
      { id: 'slideshow-maker', name: 'Photo to Video', desc: 'Animate studio photos into clips', badge: null },
      { id: 'gif-maker', name: 'Batch GIF Maker', desc: 'Combine processed images into GIF', badge: null },
    ],
  },
  {
    id: 'photo-studio',
    label: 'Photo Studio',
    tools: [
      { id: 'id-photo', name: 'ID & Passport Photo', desc: 'Auto-crop with compliant backgrounds', badge: 'HOT' },
      { id: 'headshot-bg', name: 'Headshot Studio', desc: 'Clean corporate & LinkedIn backdrops', badge: null },
      { id: 'shadow-gen', name: 'Drop Shadow Studio', desc: 'Realistic studio shadows for cutouts', badge: null },
    ],
  },
  {
    id: 'marketing-studio',
    label: 'Marketing Studio',
    tools: [
      { id: 'social-banner', name: 'Social Media Kit', desc: 'Instagram, YouTube & Ad sizes', badge: 'NEW' },
      { id: 'promo-card', name: 'Promo Poster Maker', desc: 'Add text & badges to product shots', badge: null },
    ],
  },
  {
    id: 'ecommerce-studio',
    label: 'Ecommerce Studio',
    tools: [
      { id: 'ecom-workbench', name: 'Ecommerce Workbench', desc: 'Amazon, Shopify & Etsy ready', badge: 'HOT' },
      { id: 'product-staging', name: 'AI Product Staging', desc: 'Place products on studio surfaces', badge: null },
      { id: 'white-bg', name: 'Pure White Background', desc: '1-click marketplace compliance', badge: null },
    ],
  },
  {
    id: 'ai-models',
    label: 'AI Models',
    tools: [
      { id: 'modnet-wasm', name: 'In-Browser ONNX / WASM', desc: '100% Free, private local AI model', badge: 'FREE' },
      { id: 'edge-matting', name: 'Hair & Edge Matting', desc: 'Fine detail alpha-matte refinement', badge: null },
    ],
  },
];

export const SOLUTIONS_LIST = [
  'E-commerce Photo Editing',
  'Backgrounds Tools',
  'AI Photo Editing',
  'Image Enhancement & Restoration',
  'AI Interior & Product Staging',
  'Batch Marketing Assets',
];

export const BG_PRESETS = [
  { id: 'transparent', label: 'Transparent', type: 'transparent', value: 'transparent' },
  { id: 'white', label: 'Pure White', type: 'solid', value: '#ffffff' },
  { id: 'black', label: 'Studio Black', type: 'solid', value: '#111827' },
  { id: 'mint', label: 'Clip Pad Ice', type: 'solid', value: '#e6fbf9' },
  { id: 'teal', label: 'Brand Teal', type: 'solid', value: '#0abab5' },
  { id: 'sunset', label: 'Warm Sunset', type: 'gradient', value: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)' },
  { id: 'ocean', label: 'Ocean Breeze', type: 'gradient', value: 'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)' },
  { id: 'studio-gray', label: 'Studio Gray', type: 'gradient', value: 'linear-gradient(180deg, #f3f4f6 0%, #d1d5db 100%)' },
];

export const RESIZE_PRESETS = [
  { id: 'original', label: 'Original Size', width: null, height: null },
  { id: 'amazon', label: 'Amazon / Shopify (1000×1000)', width: 1000, height: 1000 },
  { id: 'ig-post', label: 'Instagram Post (1080×1080)', width: 1080, height: 1080 },
  { id: 'ig-story', label: 'Instagram Story (1080×1920)', width: 1080, height: 1920 },
  { id: 'yt-thumb', label: 'YouTube Thumbnail (1280×720)', width: 1280, height: 720 },
];

export const MARKETING_SKILLS = [
  {
    category: 'Video Ads',
    items: ['Clone Video Ad', 'Photo to Video Ad', 'Script to Video Ad', 'Shoppable Short Drama', 'TVC Ad'],
  },
  {
    category: 'UGC Videos',
    items: ['Before & After', 'Problem & Solution', 'Selling Points', 'Tutorial', 'UGC Ads', 'UGC Try-On', 'Unboxing'],
  },
  {
    category: 'Story Videos',
    items: ['Anime Video', 'Cinematic 3D', 'Fruit Story', 'Ghibli Animation', 'GTA Film', 'Kids Video', 'Minecraft Animation', 'Roblox Animation'],
  },
  {
    category: 'E-Commerce',
    items: ['A+ Content', 'Product Image Set', 'Product Angles', 'Talking-Head Sales Video', 'Product Sales Video', 'Garment Image Set', 'Product Images', 'Product Staging', 'Virtual Try-On', 'E-commerce Hero Shot'],
  },
  {
    category: 'Design & Create',
    items: ['Remove Background', 'Video Clone', 'Interior Design Render', 'AI Portrait & Avatar', 'Poster & Illustration', 'Image Upscale & Enhance', 'Photo to Anime', 'Restore & Colorize', 'Still to Motion', 'Brand Mood Film', 'Talking Avatar', 'Video Restyle'],
  },
];
