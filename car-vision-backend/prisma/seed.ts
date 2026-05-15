import { PrismaClient, Category, Role, CarStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('开始初始化数据库种子数据...');

  // ==================== 清理旧数据 ====================
  await prisma.browseHistory.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.testDrive.deleteMany();
  await prisma.carColor.deleteMany();
  await prisma.car.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.user.deleteMany();
  console.log('已清理旧数据');

  // ==================== 创建用户 ====================
  const adminPassword = await bcrypt.hash('admin123', 10);
  const userPassword = await bcrypt.hash('test123', 10);

  const admin = await prisma.user.create({
    data: {
      username: 'admin',
      password: adminPassword,
      email: 'admin@carvision.com',
      role: Role.ADMIN,
    },
  });

  const testUser = await prisma.user.create({
    data: {
      username: 'testuser',
      password: userPassword,
      email: 'test@carvision.com',
      role: Role.USER,
    },
  });

  console.log('已创建用户: admin, testuser');

  // ==================== 创建品牌 ====================
  const brandsData = [
    { name: '特斯拉', country: '美国', logo: '/logos/tesla.svg' },
    { name: '比亚迪', country: '中国', logo: '/logos/byd.svg' },
    { name: '蔚来', country: '中国', logo: '/logos/nio.svg' },
    { name: '宝马', country: '德国', logo: '/logos/bmw.svg' },
    { name: '奔驰', country: '德国', logo: '/logos/mercedes.svg' },
    { name: '小米', country: '中国', logo: '/logos/xiaomi.svg' },
  ];

  const brands: Record<string, any> = {};
  for (const b of brandsData) {
    brands[b.name] = await prisma.brand.create({ data: b });
  }
  console.log('已创建品牌: 特斯拉, 比亚迪, 蔚来, 宝马, 奔驰');

  // ==================== 创建车型 ====================

  // 特斯拉
  const teslaModel3 = await prisma.car.create({
    data: {
      brandId: brands['特斯拉'].id,
      name: 'Model 3',
      category: Category.NEW_ENERGY,
      priceMin: 23.19,
      priceMax: 33.59,
      year: 2024,
      description: '特斯拉Model 3是一款纯电动中型轿车，以极简设计、智能驾驶和出色的续航能力著称。',
      engine: '永磁同步电机',
      horsepower: 283,
      torque: 450,
      acceleration: 6.1,
      topSpeed: 225,
      rangeKm: 606,
      batteryCapacity: 60.0,
      wheelbase: 2875,
      length: 4720,
      width: 1848,
      height: 1442,
      isFeatured: true,
      status: CarStatus.ACTIVE,
      coverImage: "/uploads/images/tesla-model3-cover.jpg",
      images: ["/uploads/images/tesla-model3-cover.jpg", "/uploads/images/tesla-model3-front.jpg", "/uploads/images/tesla-model3-side.jpg"],
    },
  });

  await prisma.carColor.createMany({
    data: [
      { carId: teslaModel3.id, name: '珍珠白', hexCode: '#F5F5F5' },
      { carId: teslaModel3.id, name: '纯黑', hexCode: '#1A1A1A' },
      { carId: teslaModel3.id, name: '中国红', hexCode: '#E60012' },
      { carId: teslaModel3.id, name: '冷光银', hexCode: '#8C8C8C' },
    ],
  });

  const teslaModelY = await prisma.car.create({
    data: {
      brandId: brands['特斯拉'].id,
      name: 'Model Y',
      category: Category.NEW_ENERGY,
      priceMin: 26.39,
      priceMax: 36.39,
      year: 2024,
      description: '特斯拉Model Y是一款纯电动中型SUV，空间宽敞，兼具轿车的驾驶感与SUV的实用性。',
      engine: '永磁同步电机',
      horsepower: 299,
      torque: 440,
      acceleration: 5.9,
      topSpeed: 217,
      rangeKm: 554,
      batteryCapacity: 60.0,
      wheelbase: 2890,
      length: 4750,
      width: 1921,
      height: 1624,
      isFeatured: true,
      status: CarStatus.ACTIVE,
      coverImage: "/uploads/images/tesla-modely-cover.jpg",
      images: ["/uploads/images/tesla-modely-cover.jpg", "/uploads/images/tesla-modely-side.jpg"],
    },
  });

  await prisma.carColor.createMany({
    data: [
      { carId: teslaModelY.id, name: '珍珠白', hexCode: '#F5F5F5' },
      { carId: teslaModelY.id, name: '纯黑', hexCode: '#1A1A1A' },
      { carId: teslaModelY.id, name: '中国红', hexCode: '#E60012' },
    ],
  });

  const teslaModelS = await prisma.car.create({
    data: {
      brandId: brands['特斯拉'].id,
      name: 'Model S',
      category: Category.NEW_ENERGY,
      priceMin: 75.49,
      priceMax: 85.49,
      year: 2024,
      description: '特斯拉Model S是一款豪华纯电动轿车，拥有超长续航和极致性能。',
      engine: '双电机全轮驱动',
      horsepower: 670,
      torque: 800,
      acceleration: 3.2,
      topSpeed: 250,
      rangeKm: 715,
      batteryCapacity: 100.0,
      wheelbase: 2960,
      length: 4970,
      width: 1964,
      height: 1445,
      isFeatured: false,
      status: CarStatus.ACTIVE,
      coverImage: "/uploads/images/tesla-models-cover.jpg",
      images: ["/uploads/images/tesla-models-cover.jpg", "/uploads/images/tesla-models-side.jpg"],
    },
  });

  // 比亚迪
  const bydHan = await prisma.car.create({
    data: {
      brandId: brands['比亚迪'].id,
      name: '汉',
      category: Category.NEW_ENERGY,
      priceMin: 21.48,
      priceMax: 33.18,
      year: 2024,
      description: '比亚迪汉是旗舰级新能源轿车，搭载刀片电池，安全性与续航兼优。',
      engine: '永磁同步电机',
      horsepower: 245,
      torque: 350,
      acceleration: 7.9,
      topSpeed: 185,
      rangeKm: 715,
      batteryCapacity: 85.4,
      wheelbase: 2920,
      length: 4995,
      width: 1910,
      height: 1495,
      isFeatured: true,
      status: CarStatus.ACTIVE,
      coverImage: "/uploads/images/byd-han-cover.jpg",
      images: ["/uploads/images/byd-han-cover.jpg", "/uploads/images/byd-han-side.jpg"],
    },
  });

  await prisma.carColor.createMany({
    data: [
      { carId: bydHan.id, name: '赤帝红', hexCode: '#C41E3A' },
      { carId: bydHan.id, name: '时光灰', hexCode: '#808080' },
      { carId: bydHan.id, name: '雪域白', hexCode: '#FAFAFA' },
    ],
  });

  const bydTang = await prisma.car.create({
    data: {
      brandId: brands['比亚迪'].id,
      name: '唐',
      category: Category.NEW_ENERGY,
      priceMin: 21.48,
      priceMax: 35.48,
      year: 2024,
      description: '比亚迪唐是一款中大型新能源SUV，七座布局，空间充裕，动力强劲。',
      engine: '永磁同步电机',
      horsepower: 245,
      torque: 350,
      acceleration: 8.9,
      topSpeed: 180,
      rangeKm: 635,
      batteryCapacity: 108.8,
      wheelbase: 2820,
      length: 4970,
      width: 1955,
      height: 1745,
      isFeatured: false,
      status: CarStatus.ACTIVE,
      coverImage: "/uploads/images/byd-tang-cover.jpg",
      images: ["/uploads/images/byd-tang-cover.jpg", "/uploads/images/byd-tang-side.jpg"],
    },
  });

  const bydSongPlus = await prisma.car.create({
    data: {
      brandId: brands['比亚迪'].id,
      name: '宋PLUS',
      category: Category.NEW_ENERGY,
      priceMin: 15.48,
      priceMax: 21.48,
      year: 2024,
      description: '比亚迪宋PLUS是一款紧凑型新能源SUV，性价比极高，城市通勤首选。',
      engine: '永磁同步电机',
      horsepower: 184,
      torque: 280,
      acceleration: 8.5,
      topSpeed: 170,
      rangeKm: 505,
      batteryCapacity: 71.8,
      wheelbase: 2765,
      length: 4785,
      width: 1890,
      height: 1660,
      isFeatured: false,
      status: CarStatus.ACTIVE,
      coverImage: "/uploads/images/byd-song-cover.jpg",
      images: ["/uploads/images/byd-song-cover.jpg", "/uploads/images/byd-song-side.jpg"],
    },
  });

  // 蔚来
  const nioES6 = await prisma.car.create({
    data: {
      brandId: brands['蔚来'].id,
      name: 'ES6',
      category: Category.NEW_ENERGY,
      priceMin: 33.80,
      priceMax: 50.00,
      year: 2024,
      description: '蔚来ES6是一款中型纯电SUV，支持换电模式，智能座舱体验出色。',
      engine: '双电机四驱',
      horsepower: 490,
      torque: 725,
      acceleration: 4.5,
      topSpeed: 200,
      rangeKm: 625,
      batteryCapacity: 100.0,
      wheelbase: 2915,
      length: 4854,
      width: 1995,
      height: 1703,
      isFeatured: true,
      status: CarStatus.ACTIVE,
      coverImage: "/uploads/images/nio-es6-cover.jpg",
      images: ["/uploads/images/nio-es6-cover.jpg", "/uploads/images/nio-es6-side.jpg"],
    },
  });

  await prisma.carColor.createMany({
    data: [
      { carId: nioES6.id, name: '星灰', hexCode: '#6B6B6B' },
      { carId: nioES6.id, name: '深空黑', hexCode: '#0D0D0D' },
      { carId: nioES6.id, name: '云白', hexCode: '#F0F0F0' },
    ],
  });

  const nioET7 = await prisma.car.create({
    data: {
      brandId: brands['蔚来'].id,
      name: 'ET7',
      category: Category.NEW_ENERGY,
      priceMin: 35.80,
      priceMax: 50.60,
      year: 2024,
      description: '蔚来ET7是一款豪华纯电动轿车，搭载激光雷达与高算力芯片，自动驾驶能力强。',
      engine: '双电机四驱',
      horsepower: 653,
      torque: 850,
      acceleration: 3.8,
      topSpeed: 200,
      rangeKm: 700,
      batteryCapacity: 100.0,
      wheelbase: 3060,
      length: 5101,
      width: 1987,
      height: 1505,
      isFeatured: true,
      status: CarStatus.ACTIVE,
      coverImage: "/uploads/images/nio-et7-cover.jpg",
      images: ["/uploads/images/nio-et7-cover.jpg", "/uploads/images/nio-et7-side.jpg"],
    },
  });

  const nioET5 = await prisma.car.create({
    data: {
      brandId: brands['蔚来'].id,
      name: 'ET5',
      category: Category.NEW_ENERGY,
      priceMin: 29.80,
      priceMax: 35.60,
      year: 2024,
      description: '蔚来ET5是一款中型纯电轿跑，设计运动时尚，适合年轻消费者。',
      engine: '双电机四驱',
      horsepower: 490,
      torque: 700,
      acceleration: 4.3,
      topSpeed: 200,
      rangeKm: 560,
      batteryCapacity: 75.0,
      wheelbase: 2888,
      length: 4790,
      width: 1960,
      height: 1499,
      isFeatured: false,
      status: CarStatus.ACTIVE,
      coverImage: "/uploads/images/nio-et5-cover.jpg",
      images: ["/uploads/images/nio-et5-cover.jpg", "/uploads/images/nio-et5-side.jpg"],
    },
  });

  // 宝马
  const bmw3 = await prisma.car.create({
    data: {
      brandId: brands['宝马'].id,
      name: '3系',
      category: Category.SEDAN,
      priceMin: 29.99,
      priceMax: 39.99,
      year: 2024,
      description: '宝马3系是运动型豪华中型轿车的标杆，操控精准，驾驶乐趣十足。',
      engine: '2.0T 涡轮增压',
      horsepower: 184,
      torque: 300,
      acceleration: 7.6,
      topSpeed: 233,
      rangeKm: undefined,
      batteryCapacity: undefined,
      wheelbase: 2851,
      length: 4728,
      width: 1827,
      height: 1452,
      isFeatured: true,
      status: CarStatus.ACTIVE,
      coverImage: "/uploads/images/bmw-3series-cover.jpg",
      images: ["/uploads/images/bmw-3series-cover.jpg", "/uploads/images/bmw-3series-front.jpg", "/uploads/images/bmw-3series-side.jpg"],
    },
  });

  await prisma.carColor.createMany({
    data: [
      { carId: bmw3.id, name: '矿石白', hexCode: '#ECECEC' },
      { carId: bmw3.id, name: '碳黑', hexCode: '#1C1C1C' },
      { carId: bmw3.id, name: '波尔蒂芒蓝', hexCode: '#0055A4' },
    ],
  });

  const bmwX3 = await prisma.car.create({
    data: {
      brandId: brands['宝马'].id,
      name: 'X3',
      category: Category.SUV,
      priceMin: 39.28,
      priceMax: 48.58,
      year: 2024,
      description: '宝马X3是一款中型豪华SUV，兼顾城市驾驶与轻度越野能力。',
      engine: '2.0T 涡轮增压',
      horsepower: 245,
      torque: 350,
      acceleration: 6.8,
      topSpeed: 235,
      rangeKm: undefined,
      batteryCapacity: undefined,
      wheelbase: 2864,
      length: 4734,
      width: 1891,
      height: 1674,
      isFeatured: false,
      status: CarStatus.ACTIVE,
      coverImage: "/uploads/images/bmw-x3-cover.jpg",
      images: ["/uploads/images/bmw-x3-cover.jpg", "/uploads/images/bmw-x3-side.jpg"],
    },
  });

  const bmw5 = await prisma.car.create({
    data: {
      brandId: brands['宝马'].id,
      name: '5系',
      category: Category.SEDAN,
      priceMin: 43.99,
      priceMax: 55.99,
      year: 2024,
      description: '宝马5系是豪华中大型轿车，商务与运动兼顾，配置丰富。',
      engine: '2.0T 涡轮增压',
      horsepower: 258,
      torque: 400,
      acceleration: 6.5,
      topSpeed: 250,
      rangeKm: undefined,
      batteryCapacity: undefined,
      wheelbase: 2975,
      length: 5087,
      width: 1868,
      height: 1500,
      isFeatured: false,
      status: CarStatus.ACTIVE,
      coverImage: "/uploads/images/bmw-5series-cover.jpg",
      images: ["/uploads/images/bmw-5series-cover.jpg", "/uploads/images/bmw-5series-side.jpg"],
    },
  });

  // 奔驰
  const benzC = await prisma.car.create({
    data: {
      brandId: brands['奔驰'].id,
      name: 'C级',
      category: Category.SEDAN,
      priceMin: 33.48,
      priceMax: 41.48,
      year: 2024,
      description: '奔驰C级是豪华中型轿车，内饰精致，乘坐舒适，品牌影响力强。',
      engine: '1.5T 涡轮增压 + 48V轻混',
      horsepower: 204,
      torque: 320,
      acceleration: 7.7,
      topSpeed: 236,
      rangeKm: undefined,
      batteryCapacity: undefined,
      wheelbase: 2882,
      length: 4882,
      width: 1820,
      height: 1461,
      isFeatured: true,
      status: CarStatus.ACTIVE,
      coverImage: "/uploads/images/mercedes-cclass-cover.jpg",
      images: ["/uploads/images/mercedes-cclass-cover.jpg", "/uploads/images/mercedes-cclass-side.jpg"],
    },
  });

  await prisma.carColor.createMany({
    data: [
      { carId: benzC.id, name: '极地白', hexCode: '#FAFAFA' },
      { carId: benzC.id, name: '曜岩黑', hexCode: '#1A1A1A' },
      { carId: benzC.id, name: '石墨灰', hexCode: '#5A5A5A' },
    ],
  });

  const benzGLC = await prisma.car.create({
    data: {
      brandId: brands['奔驰'].id,
      name: 'GLC',
      category: Category.SUV,
      priceMin: 40.28,
      priceMax: 54.18,
      year: 2024,
      description: '奔驰GLC是中型豪华SUV，外观大气，内饰豪华，行驶质感出众。',
      engine: '2.0T 涡轮增压',
      horsepower: 258,
      torque: 400,
      acceleration: 6.5,
      topSpeed: 240,
      rangeKm: undefined,
      batteryCapacity: undefined,
      wheelbase: 2888,
      length: 4826,
      width: 1890,
      height: 1640,
      modelUrl: '/models/mercedes-glc/scene.gltf',
      isFeatured: true,
      status: CarStatus.ACTIVE,
      coverImage: "/uploads/images/mercedes-glc-cover.jpg",
      images: ["/uploads/images/mercedes-glc-cover.jpg", "/uploads/images/mercedes-glc-side.jpg"],
    },
  });

  const benzE = await prisma.car.create({
    data: {
      brandId: brands['奔驰'].id,
      name: 'E级',
      category: Category.SEDAN,
      priceMin: 44.82,
      priceMax: 56.42,
      year: 2024,
      description: '奔驰E级是豪华中大型轿车，行政级座驾，舒适与科技完美结合。',
      engine: '2.0T 涡轮增压 + 48V轻混',
      horsepower: 258,
      torque: 400,
      acceleration: 6.6,
      topSpeed: 250,
      rangeKm: undefined,
      batteryCapacity: undefined,
      wheelbase: 2961,
      length: 4949,
      width: 1852,
      height: 1472,
      modelUrl: '/models/mercedes-e-class/scene.gltf',
      isFeatured: false,
      status: CarStatus.ACTIVE,
      coverImage: "/uploads/images/mercedes-eclass-cover.jpg",
      images: ["/uploads/images/mercedes-eclass-cover.jpg", "/uploads/images/mercedes-eclass-side.jpg"],
    },
  });

  // 小米
  const xiaomiSU7 = await prisma.car.create({
    data: {
      brandId: brands['小米'].id,
      name: 'SU7',
      category: Category.NEW_ENERGY,
      priceMin: 21.59,
      priceMax: 29.99,
      year: 2024,
      description: '小米SU7是小米汽车首款车型，定位C级高性能生态科技轿车，搭载自研超级电机，零百加速2.78秒，CLTC续航800+km。',
      engine: '双电机四驱',
      horsepower: 673,
      torque: 838,
      acceleration: 2.78,
      topSpeed: 265,
      rangeKm: 800,
      batteryCapacity: 101.0,
      wheelbase: 3000,
      length: 4997,
      width: 1963,
      height: 1455,
      modelUrl: '/models/xiaomi-su7/scene.gltf',
      isFeatured: true,
      status: CarStatus.ACTIVE,
      coverImage: "/uploads/images/xiaomi-su7-cover.jpg",
      images: ["/uploads/images/xiaomi-su7-cover.jpg", "/uploads/images/xiaomi-su7-side.jpg", "/uploads/images/xiaomi-su7-interior.jpg"],
    },
  });

  await prisma.carColor.createMany({
    data: [
      { carId: xiaomiSU7.id, name: '海湾蓝', hexCode: '#1E3A5F' },
      { carId: xiaomiSU7.id, name: '雅灰', hexCode: '#8C8C8C' },
      { carId: xiaomiSU7.id, name: '橄榄绿', hexCode: '#4A5D23' },
      { carId: xiaomiSU7.id, name: '霞光紫', hexCode: '#7B2D8B' },
    ],
  });

  // 注意：3D模型文件需要单独获取，格式为 glTF/GLB
  // 推荐来源：
  // 1. Three.js 官方示例中的免费模型
  // 2. Sketchfab 上标注 CC 协议的免费模型
  // 3. GitHub 上的开源汽车模型项目
  // 将下载的 .glb 文件放入后端 uploads/models/ 目录
  // 当前仅小米 SU7 配置了 modelUrl，其余车型 modelUrl 为 null，前端会自动降级到图片模式

  console.log('已创建车型及配色数据');
  console.log('');
  console.log('==================== 种子数据初始化完成 ====================');
  console.log(`品牌数量: ${brandsData.length}`);
  console.log('车型列表:');
  console.log('  特斯拉: Model 3, Model Y, Model S');
  console.log('  比亚迪: 汉, 唐, 宋PLUS');
  console.log('  蔚来:   ES6, ET7, ET5');
  console.log('  宝马:   3系, X3, 5系');
  console.log('  奔驰:   C级, GLC, E级');
  console.log('  小米:   SU7');
  console.log('用户账号:');
  console.log('  管理员: admin / admin123');
  console.log('  测试号: testuser / test123');
  console.log('============================================================');
}

main()
  .catch((e) => {
    console.error('种子数据初始化失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
