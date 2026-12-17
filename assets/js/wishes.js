/**
 * wishes.js — kho lời chúc theo chủ đề, số may mắn, quẻ đầu xuân và gợi ý điều ước.
 */

export const WISH_CATEGORIES = {
  all: {
    id: 'all',
    label: 'Tất cả',
    wishes: [
      'Một năm mới an khang, vạn sự như ý. Chúc bạn luôn rạng rỡ như hoa mai ngày Tết, và mọi điều tốt đẹp nhất sẽ tìm đến bạn.',
      'Năm mới đến rồi! Chúc bạn tiền vào như nước, tình ra như suối, sức khỏe dồi dào và nụ cười không bao giờ tắt.',
      'Xuân sang, chúc bạn vạn điều như ý, ngàn điều an nhiên. Việc gì cũng suôn sẻ, gặp gì cũng may mắn.',
      'Chúc mừng năm mới! Mong năm nay bạn gặp thật nhiều điều tử tế, làm được những việc mình thích và yêu thương đúng người.',
      'Năm mới, chúc bạn có những ngày thật vui, những đêm thật say giấc, và một trái tim luôn ấm áp.',
      'Chúc bạn năm mới tung bay như chiếc lồng đèn, tỏa sáng như pháo hoa và bình an như đêm xuân.',
      'Mong mọi điều bạn cố gắng đều được đền đáp, mọi điều bạn yêu thương đều ở lại. Chúc mừng năm mới!',
      'Chúc bạn năm mới đủ đầy để sẻ chia, đủ vững vàng để bước tiếp, và đủ yêu thương để thấy ngày nào cũng đáng.',
    ],
  },
  family: {
    id: 'family',
    label: 'Gia đình',
    wishes: [
      'Xuân về, kính chúc gia đình mình luôn mạnh khỏe, bình an, tiếng cười rộn rã khắp gian nhà và lúc nào cũng sum vầy ấm áp.',
      'Chúc bố mẹ một năm mới thật nhiều sức khỏe, bớt âu lo, sống vui mỗi ngày bên con cháu. Nhà mình mãi là chốn bình yên nhất!',
      'Năm mới Đinh Mùi, chúc cả nhà vạn sự hanh thông, trong ấm ngoài êm, tài lộc đầy nhà và giữ mãi những bữa cơm sum họp.',
      'Cầu cho năm nay: gia đình bình an, người lớn an vui, trẻ nhỏ hay ăn chóng lớn, mọi người lúc nào cũng thương yêu nhau.',
    ],
  },
  love: {
    id: 'love',
    label: 'Thương mến',
    wishes: [
      'Năm mới đến rồi, cảm ơn vì đã ở cạnh nhau suốt một năm qua. Mong mùa xuân nào chúng ta cũng nắm tay nhau ngắm pháo hoa như thế.',
      'Chúc người thương một năm mới dịu dàng, luôn mỉm cười thật tươi và nhớ rằng luôn có một người ở đây chờ bạn về.',
      'Xuân này chẳng ước gì nhiều, chỉ mong bạn khỏe mạnh, bình yên, và trái tim vẫn luôn dành một góc nhỏ ấm áp cho mình.',
      'Một năm mới thật đẹp nhé! Mong mọi con đường bạn đi đều có nắng vàng, và đoạn đường nào cũng có chúng mình cùng bước.',
    ],
  },
  friends: {
    id: 'friends',
    label: 'Bạn bè',
    wishes: [
      'Năm mới chúc hội bạn thân: tiền đầy túi, tình đầy tim, deadline tự tan biến và sớm ngày giàu sang để còn khao nhau đi ăn!',
      'Xuân này chúc bạn bớt thức khuya, thêm nhuận sắc, ví luôn rủng rỉnh và rủ đi chơi là có mặt ngay không cần lý do!',
      'Chúc bạn một năm mới: việc nhẹ lương cao, người thương tự tới, đi đâu cũng gặp quý nhân và không bao giờ hết chuyện để cười.',
      'Chúc mừng năm mới! Mong năm nay mọi ước mơ ấp ủ đều nở hoa, tình bạn của chúng mình lúc nào cũng bền chặt như thuở ban đầu.',
    ],
  },
  work: {
    id: 'work',
    label: 'Công việc',
    wishes: [
      'Kính chúc năm mới công danh thăng tiến, sự nghiệp như diều gặp gió, mọi dự án đều về đích rực rỡ và gặt hái thật nhiều thành công.',
      'Chúc bạn một năm mới bứt phá ngoạn mục, gặp đối tác tin cậy, đồng nghiệp ăn ý, tài lộc dồi dào và vạn sự hanh thông.',
      'Xuân Đinh Mùi chúc bạn chân cứng đá mềm, giữ vững nhiệt huyết, làm việc gì cũng thuận buồm xuôi gió và được đền đáp xứng đáng.',
      'Chúc mừng năm mới! Chúc sự nghiệp vững vàng, ý tưởng tuôn trào, thu nhập tăng trưởng và luôn giữ được niềm vui trong công việc.',
    ],
  },
  poem: {
    id: 'poem',
    label: 'Thơ & Câu đối',
    wishes: [
      'Mai vàng nở rộ đón xuân sang — Chúc bạn quanh năm mãi vững vàng — Lộc biếc đầy tay, tình ấm áp — Gia đình hạnh phúc, sống an khang.',
      'Pháo hoa rực sáng giữa trời đêm — Gửi trọn bình an tới bên thềm — Năm mới an khang, tài lộc tới — Niềm vui ở lại mãi êm đềm.',
      'Tân niên hạnh phúc bình an tiến — Xuân nhật vinh hoa phú quý lai. Chúc bạn một năm mới cát tường, vạn sự như ý!',
      'Đa lộc, đa tài, đa phú quý — Đắc thời, đắc lợi, đắc nhân tâm. Xuân Đinh Mùi rực rỡ và viên mãn nhé!',
    ],
  },
};

export const WISHES = Object.values(WISH_CATEGORIES).flatMap((cat) => cat.wishes);

export const LUCKY_NUMBERS = [
  '168', '188', '288', '368', '518', '666', '686', '688', '786',
  '868', '888', '986', '999', '1688', '2027', '6868', '8888', '9999',
];

export const LUCKY_REWARDS = [
  'Lộc Bình An',
  'Lộc Phát Tài',
  'Lộc Quý Nhân',
  'Lộc Công Danh',
  'Lộc Hoa Đào',
  'Lộc Hoan Hỉ',
  'Lộc Viên Mãn',
  'Lộc Như Ý',
];

export const FORTUNES = [
  {
    id: 1,
    rank: 'Đại Cát',
    title: 'Mã Đáo Thành Công',
    poem: 'Gió xuân thổi nhẹ cánh buồm căng,\nĐường lớn thênh thang ánh nguyệt hằng.\nViệc cũ qua rồi, duyên mới tới,\nMột năm rực rỡ tựa sao băng.',
    meaning: 'Mọi kế hoạch ấp ủ bấy lâu nay đã đến độ chín muồi. Chỉ cần tự tin bước tới, quý nhân sẽ tự nhiên xuất hiện.',
    scores: { career: 5, wealth: 5, love: 4, health: 5 },
    luckyColor: 'Đỏ Son & Vàng Kim',
    luckyDirection: 'Đông Nam',
    advice: 'Chủ động bắt đầu dự án hoặc lời hứa mới trong mùng 1–mùng 6.',
  },
  {
    id: 2,
    rank: 'Thượng Cát',
    title: 'Hoa Mai Gặp Nắng',
    poem: 'Nụ vàng hé nở trước hiên nhà,\nHương sắc hòa chung khúc hoan ca.\nLộc biếc đầy cành, tâm tĩnh lặng,\nTháng ngày êm ấm chẳng phôi pha.',
    meaning: 'Năm nay vận khí nhẹ nhàng mà bền bỉ, tiền bạc đủ đầy, tinh thần phơi phới và gia đạo yên ấm.',
    scores: { career: 4, wealth: 5, love: 5, health: 4 },
    luckyColor: 'Vàng Mai',
    luckyDirection: 'Chính Nam',
    advice: 'Dành thêm thời gian cho bữa cơm gia đình và những cuộc gặp gỡ đầu năm.',
  },
  {
    id: 3,
    rank: 'Đại Cát',
    title: 'Kim Ngọc Mãn Đường',
    poem: 'Ngọc quý ẩn mình đợi nắng lên,\nChữ tín dựng xây, phúc lộc bền.\nTài chính hanh thông, đường rộng mở,\nNiềm vui gõ cửa suốt ngày đêm.',
    meaning: 'Tài lộc khởi sắc rõ rệt, đặc biệt từ những nỗ lực kiên trì năm cũ. Chi tiêu hợp lý sẽ tích lũy lớn.',
    scores: { career: 5, wealth: 5, love: 4, health: 4 },
    luckyColor: 'Vàng Ánh Kim',
    luckyDirection: 'Chính Tây',
    advice: 'Ghi chép mục tiêu tài chính rõ ràng ngay tuần đầu tiên của năm.',
  },
  {
    id: 4,
    rank: 'Thượng Cát',
    title: 'Đào Hoa Chớm Nở',
    poem: 'Cành đào phơn phớt sắc tình xuân,\nMột ánh nhìn trao bỗng hóa gần.\nNgười cũ thêm thương, người mới mến,\nTrọn năm tim ấm chẳng phân vân.',
    meaning: 'Nhân duyên cực vượng! Người độc thân dễ gặp người tâm đầu ý hợp; người có đôi thêm gắn bó ngọt ngào.',
    scores: { career: 4, wealth: 4, love: 5, health: 4 },
    luckyColor: 'Hồng Đào',
    luckyDirection: 'Chính Đông',
    advice: 'Đừng ngại mở lòng, một lời chúc Tết chân thành có thể mở ra câu chuyện mới.',
  },
  {
    id: 5,
    rank: 'Thượng Cát',
    title: 'Thanh Vân Đắc Lộ',
    poem: 'Mây xanh vờn đỉnh núi non cao,\nChí lớn vươn lên chẳng ngại ngần.\nHọc hành thi cử đều thông đạt,\nDanh thơm bay khắp chốn xa gần.',
    meaning: 'Rất tốt cho học tập, thi cử, thăng chức và chuyển mình nghề nghiệp. Càng học hỏi càng mở rộng cơ hội.',
    scores: { career: 5, wealth: 4, love: 3, health: 5 },
    luckyColor: 'Ngọc Bích',
    luckyDirection: 'Đông Bắc',
    advice: 'Đăng ký một kỹ năng mới hoặc đặt mục tiêu đột phá trong quý I.',
  },
  {
    id: 6,
    rank: 'Trung Cát',
    title: 'Thuận Buồm Xuôi Gió',
    poem: 'Sông dài sóng lặng nước xuôi dòng,\nLòng giữ an nhiên ắt đại thông.\nChớ vội bon chen điều hư ảo,\nChậm mà chắc chắn sẽ thành công.',
    meaning: 'Không cần vội vàng bứt tốc, cứ đi đúng nhịp của mình. Sự điềm tĩnh chính là lá bùa may mắn của bạn.',
    scores: { career: 4, wealth: 4, love: 4, health: 5 },
    luckyColor: 'Xanh Lam Đêm',
    luckyDirection: 'Chính Bắc',
    advice: 'Giữ nhịp sinh hoạt điều độ, ngủ đủ giấc và tránh quyết định nóng vội.',
  },
  {
    id: 7,
    rank: 'Đại Cát',
    title: 'Phúc Tinh Cao Chiếu',
    poem: 'Đêm giao thừa sáng ánh sao rơi,\nQuý nhân đưa lối giữa dòng đời.\nKhó khăn hóa nhỏ, nhỏ hóa không,\nNụ cười rạng rỡ suốt muôn nơi.',
    meaning: 'Khi cần sẽ có người giúp, khi mỏi sẽ có nơi tựa. Năng lượng tích cực của bạn thu hút rất nhiều thiện duyên.',
    scores: { career: 5, wealth: 4, love: 5, health: 5 },
    luckyColor: 'Trắng Ngọc & Vàng',
    luckyDirection: 'Tây Nam',
    advice: 'Giúp đỡ một ai đó việc nhỏ đầu năm, phúc lành sẽ quay lại gấp bội.',
  },
  {
    id: 8,
    rank: 'Thượng Cát',
    title: 'Xuân Phong Đắc Ý',
    poem: 'Nắng ấm chan hòa khắp phố phường,\nÁo mới tung bay đón cát tường.\nSức khỏe dồi dào, lòng phơi phới,\nĐi đâu cũng thấy ngập yêu thương.',
    meaning: 'Tinh thần và thể chất đều sung mãn, phù hợp cho những chuyến đi xa, trải nghiệm mới và sáng tạo.',
    scores: { career: 4, wealth: 4, love: 5, health: 5 },
    luckyColor: 'Cam San Hô',
    luckyDirection: 'Nam',
    advice: 'Lên kế hoạch một chuyến du xuân hoặc chụp thật nhiều ảnh kỷ niệm.',
  },
  {
    id: 9,
    rank: 'Trung Cát',
    title: 'Tích Tiểu Thành Đại',
    poem: 'Giọt sương gom lại hóa dòng sông,\nMỗi bước kiên trì chẳng uổng công.\nGiữa năm gặt hái mùa hoa trái,\nCuối năm rủng rỉnh ví đầy căng.',
    meaning: 'Nửa đầu năm gieo hạt bền bỉ, nửa cuối năm bội thu. Hãy tin vào thói quen nhỏ mỗi ngày.',
    scores: { career: 4, wealth: 5, love: 4, health: 4 },
    luckyColor: 'Nâu Gỗ Ấm',
    luckyDirection: 'Tây Bắc',
    advice: 'Nuôi một chú heo đất hoặc quỹ tiết kiệm đầu xuân từ hôm nay.',
  },
  {
    id: 10,
    rank: 'Thượng Cát',
    title: 'Hòa Khí Sinh Tài',
    poem: 'Lời nói dịu êm tựa gió lành,\nGỡ bao nút thắt hóa an bình.\nTrong nhà thuận thảo, ngoài thân thiết,\nTài lộc tự nhiên kết quả xanh.',
    meaning: 'Các mối quan hệ là chìa khóa vàng của bạn trong năm Đinh Mùi. Hợp tác cùng mọi người sẽ thắng lớn.',
    scores: { career: 5, wealth: 5, love: 4, health: 4 },
    luckyColor: 'Xanh Lục Nhạt',
    luckyDirection: 'Đông',
    advice: 'Nhắn tin hỏi thăm một người bạn cũ hoặc người thân ở xa.',
  },
  {
    id: 11,
    rank: 'Đại Cát',
    title: 'Nhật Xuất Đông Phương',
    poem: 'Bình minh rạng rỡ phía chân trời,\nXua tan mây xám đón ngày mới.\nÝ tưởng tuôn trào như suối mát,\nCơ hội vàng son mở khắp nơi.',
    meaning: 'Một bước ngoặt sáng tạo hoặc cơ hội bất ngờ đang chờ bạn. Đừng chần chừ khi cơ hội gõ cửa.',
    scores: { career: 5, wealth: 5, love: 4, health: 4 },
    luckyColor: 'Đỏ Cam Rực',
    luckyDirection: 'Đông',
    advice: 'Viết ra 3 điều lớn nhất bạn muốn làm xong trong năm 2027.',
  },
  {
    id: 12,
    rank: 'Thượng Cát',
    title: 'An Nhiên Tự Tại',
    poem: 'Trà thơm bên cửa ngắm hoa rơi,\nLòng chẳng vướng bận chuyện hơn thua.\nSức khỏe tròn đầy là báu vật,\nMỗi ngày thức dậy thấy đời vui.',
    meaning: 'Năm của sự chữa lành, bình yên và yêu bản thân. Mọi lo âu cũ dần tan biến nhường chỗ cho niềm vui giản dị.',
    scores: { career: 4, wealth: 4, love: 4, health: 5 },
    luckyColor: 'Kem Sữa & Vàng Nhạt',
    luckyDirection: 'Tây Nam',
    advice: 'Bắt đầu một thú vui thư giãn như đọc sách, trồng cây hay đi dạo tối.',
  },
];

export const WISH_LANTERN_PRESETS = [
  'Gia đình bình an, mạnh khỏe',
  'Công việc thăng tiến, vạn sự hanh thông',
  'Tiền vào như nước, ví luôn rủng rỉnh',
  'Gặp đúng người, thương đúng lúc',
  'Học hành tấn tới, thi đâu đỗ đó',
  'Bớt âu lo, ngủ ngon mỗi đêm',
];

export const GIFT_PRESETS = [
  '1 chầu trà sữa / cà phê khai xuân ☕',
  '1 bữa lẩu đầu năm không cần nhìn giá 🍲',
  '1 cái ôm thật chặt ngày gặp lại 💛',
  'Lì xì may mắn 68.686đ lấy hên 🧧',
  '1 điều ước thực hiện miễn phí ✨',
];

let lastWishIndex = -1;

export function getWishesByCategory(category = 'all') {
  return WISH_CATEGORIES[category]?.wishes ?? WISHES;
}

/** Chọn lời chúc ngẫu nhiên theo nhóm, tránh lặp lại câu vừa rồi. */
export function randomWish(category = 'all') {
  const pool = category === 'all' ? WISHES : getWishesByCategory(category);
  if (pool.length === 1) return pool[0];

  let index = Math.floor(Math.random() * pool.length);
  if (index === lastWishIndex) {
    index = (index + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
  }
  lastWishIndex = index;
  return pool[index];
}

export function randomLuckyNumber() {
  return LUCKY_NUMBERS[Math.floor(Math.random() * LUCKY_NUMBERS.length)];
}

export function randomLuckyReward() {
  return LUCKY_REWARDS[Math.floor(Math.random() * LUCKY_REWARDS.length)];
}

export function randomFortune(excludeId = null) {
  const pool = excludeId ? FORTUNES.filter((f) => f.id !== excludeId) : FORTUNES;
  return pool[Math.floor(Math.random() * pool.length)] ?? FORTUNES[0];
}
