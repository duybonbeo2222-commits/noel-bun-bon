/**
 * ============================================================
 *  CẤU HÌNH QUÀ NOEL CHO BUN (TỪ BỎN)
 *  Sếp chỉ cần sửa file này để thay tên, ảnh, nhạc & lời chúc!
 * ============================================================
 */
window.NOEL_CONFIG = {
  // Tên người nhận & người gửi
  recipientName: "Bun",
  senderName: "Bỏn",
  monogram: "B ♥ B",

  // Đường dẫn file nhạc MP3 (để trống "" sẽ tự phát hộp nhạc Noel Web Audio)
  // Ví dụ: musicUrl: "assets/nhac-noel.mp3"
  musicUrl: "",

  // 5 lời nhắn ngắn khi thắp từng ngôi sao (Màn 02 · THẮP SAO)
  starCaptions: [
    "Ngôi sao đầu tiên — để giữ lại nụ cười thật xinh của Bun.",
    "Ngôi sao thứ hai — chúc gia đình em một đêm Noel an lành, ấm áp.",
    "Ngôi sao thứ ba — cảm ơn em vì đã xuất hiện bên cạnh Bỏn.",
    "Ngôi sao thứ tư — mong hai đứa mình đi cùng nhau thật lâu dài.",
    "Ngôi sao thứ năm — có một lá thư nhỏ Bỏn giấu dành riêng cho em!"
  ],

  // 6 tấm ảnh/ký ức trong Đường hầm 3D (Màn 04 · ĐƯỜNG HẦM KÝ ỨC)
  // Nếu để imageUrl: "" thì sẽ tự vẽ thiệp Noel minh họa cực xinh.
  // Muốn gắn ảnh thật: chép ảnh vào thư mục assets/ rồi điền imageUrl: "assets/anh1.jpg"
  memories: [
    {
      title: "Đêm Noel ấm áp",
      caption: "Gửi đến em một mùa đông thật dịu dàng",
      imageUrl: "",
      palette: ["#7c1d2e", "#2b1322"],
      icon: "tree"
    },
    {
      title: "Cùng gia đình & người thân",
      caption: "Chúc em thật nhiều tiếng cười và bình an",
      imageUrl: "",
      palette: ["#1e3f35", "#0d1f1b"],
      icon: "gift"
    },
    {
      title: "Những khoảnh khắc nhỏ",
      caption: "Chỉ cần có em là ngày bình thường cũng vui",
      imageUrl: "",
      palette: ["#27345a", "#10172b"],
      icon: "star"
    },
    {
      title: "Mong luôn lâu dài",
      caption: "Đi qua thêm thật nhiều mùa Noel nữa nhé",
      imageUrl: "",
      palette: ["#5c2a3a", "#210e17"],
      icon: "heart"
    },
    {
      title: "Cảm ơn Bun",
      caption: "Vì đã luôn ở đây và thương Bỏn",
      imageUrl: "",
      palette: ["#3a2e52", "#161124"],
      icon: "sparkle"
    },
    {
      title: "Yêu em gấc là nhìuuuu",
      caption: "Bỏn ♥ Bun · Giáng sinh 2026",
      imageUrl: "",
      palette: ["#8a2033", "#2d0b14"],
      icon: "bell"
    }
  ],

  // Ảnh mặt ghép cho nhân vật Chibi (Màn 05 · GỬI BUN)
  // Để trống "" sẽ hiện mặt chibi minh họa đáng yêu mặc định.
  // Ví dụ: sender: "assets/bon.jpg", recipient: "assets/bun.jpg"
  chibiPhotos: {
    sender: "",
    recipient: ""
  },

  // Nội dung thư tình (3 trang giấy)
  letterPages: [
    "Gửi Bun,\n\nChúc em Giáng sinh vui vẻ cùng gia đình và người thân ạ. Mong mùa Noel này mang đến cho em thật nhiều niềm vui và ấm áp.",
    "Anh mong anh với em có thể lâu dài hơn ạ. Đi qua thêm thật nhiều mùa Noel nữa, vẫn luôn có nhau bên cạnh.",
    "Anh không biết nói gì hết ngoài yêu em gấc là nhìuuuu ♥\n\n— Bỏn"
  ],

  // Toàn bộ lời chúc in lên tấm thiệp PNG khi bấm "Lưu thiệp"
  cardSummary:
    "Chúc em Giáng sinh vui vẻ cùng gia đình và người thân ạ, anh mong anh với em có thể lâu dài hơn ạ, anh không biết nói gì hết ngoài yêu em gấc là nhìuuuu"
};
