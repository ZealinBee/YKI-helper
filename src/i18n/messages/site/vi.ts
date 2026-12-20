import type en from "./en";

const vi: typeof en = {
  header: {
    mainNav: "Điều hướng chính",
    nav: {
      practice: "Bài tập",
      guide: "Hướng dẫn",
      mockExam: "Thi thử",
      history: "Lịch sử",
      stats: "Thống kê",
    },
  },
  footer: {
    tagline: "{name} — luyện phần thi nói YKI trình độ trung cấp.",
    privacyNote: "Bản ghi âm chỉ lưu trong trình duyệt này. Đăng nhập để xem phản hồi của bạn trên mọi thiết bị.",
    taskTypes: "Dạng bài",
    more: "Thêm",
    guide: "Hướng dẫn phần thi nói YKI",
    pricing: "Bảng giá",
    privacy: "Quyền riêng tư",
    terms: "Điều khoản",
  },
  account: {
    signIn: "Đăng nhập",
    menu: "Menu tài khoản",
    signedIn: "Đã đăng nhập",
    planBilling: "Gói và thanh toán",
    upgrade: "Nâng cấp lên Pro",
    fromPrice: "từ €{price}/tháng",
    statistics: "Thống kê",
    mockExam: "Thi thử",
    signOut: "Đăng xuất",
  },
  consent: {
    region: "Đồng ý cookie",
    body: "Chúng tôi có thể dùng cookie của Google Ads để biết quảng cáo nào dẫn đến lượt đăng ký Pro không? Ứng dụng vẫn hoạt động bình thường khi không có chúng. <link>Chính sách quyền riêng tư</link>",
    decline: "Từ chối",
    accept: "Chấp nhận",
    settings: "Cài đặt cookie",
  },
  signIn: {
    titleCheckout: "Đăng nhập để dùng Pro",
    title: "Lưu tiến độ của bạn",
    leadCheckout: "Pro gắn với tài khoản của bạn. Trang thanh toán sẽ mở ngay khi bạn đăng nhập.",
    lead: "Miễn phí. Kết quả của bạn được lưu trên mọi thiết bị, và bạn nhận được {summary}.",
    noPassword: "Dùng tài khoản bạn đã có, không cần mật khẩu mới.",
    error: "Đăng nhập chưa hoàn tất. Vui lòng thử lại.",
    continueWith: "Tiếp tục với {provider}",
    redirecting: "Đang chuyển hướng…",
    noProviders: "Chưa cấu hình phương thức đăng nhập nào. Hãy thêm {id} và {secret} vào {env}.",
  },
  free: {
    total: { other: "{n} câu trả lời được chấm điểm miễn phí" },
    week: { other: "{n} câu trả lời được chấm điểm miễn phí mỗi tuần" },
    day: { other: "{n} câu trả lời được chấm điểm miễn phí mỗi ngày" },
  },
  limit: {
    signedOut: {
      other:
        "Bạn đã dùng hết {n} câu trả lời không cần tài khoản. Đăng nhập (miễn phí) để nhận thêm {more} câu và lưu kết quả của bạn.",
    },
    signedIn: {
      total: {
        other: "Bạn đã dùng hết {n} câu trả lời được chấm điểm miễn phí. Dùng Pro không giới hạn từ €{price}/tháng.",
      },
      week: {
        other:
          "Bạn đã dùng hết {n} câu trả lời được chấm điểm miễn phí của tuần này. Dùng Pro không giới hạn từ €{price}/tháng, hoặc quay lại vào tuần sau.",
      },
      day: {
        other:
          "Bạn đã dùng hết {n} câu trả lời được chấm điểm miễn phí của hôm nay. Dùng Pro không giới hạn từ €{price}/tháng, hoặc quay lại vào ngày mai.",
      },
    },
  },
  usage: {
    anonOut: {
      other:
        "Bạn đã dùng hết {n} câu trả lời không cần tài khoản. <signin>Đăng nhập miễn phí</signin> để nhận thêm {extra} câu và lưu kết quả, hoặc <pro>dùng Pro không giới hạn</pro> từ €{price}/tháng.",
    },
    anonLeft: {
      other:
        "Còn {remaining}/{n} câu trả lời miễn phí khi chưa có tài khoản. <signin>Đăng nhập</signin> để nhận thêm {extra} câu, hoặc <pro>dùng Pro không giới hạn</pro> từ €{price}/tháng.",
    },
    out: {
      total: {
        other:
          "Bạn đã dùng hết {n} câu trả lời được chấm điểm miễn phí. <pro>Dùng Pro không giới hạn</pro> từ €{price}/tháng: mọi câu trả lời đều được chấm điểm, có phản hồi đầy đủ, thống kê và bài thi thử.",
      },
      week: {
        other:
          "Bạn đã dùng hết {n} câu trả lời được chấm điểm miễn phí của tuần này. <pro>Dùng Pro không giới hạn</pro> từ €{price}/tháng: mọi câu trả lời đều được chấm điểm, có phản hồi đầy đủ, thống kê và bài thi thử.",
      },
      day: {
        other:
          "Bạn đã dùng hết {n} câu trả lời được chấm điểm miễn phí của hôm nay. <pro>Dùng Pro không giới hạn</pro> từ €{price}/tháng: mọi câu trả lời đều được chấm điểm, có phản hồi đầy đủ, thống kê và bài thi thử.",
      },
    },
    left: {
      total: {
        other: "Còn {remaining}/{n} câu trả lời được chấm điểm miễn phí. <pro>Dùng không giới hạn</pro> từ €{price}/tháng.",
      },
      week: {
        other:
          "Tuần này còn {remaining}/{n} câu trả lời được chấm điểm miễn phí. <pro>Dùng không giới hạn</pro> từ €{price}/tháng.",
      },
      day: {
        other:
          "Hôm nay còn {remaining}/{n} câu trả lời được chấm điểm miễn phí. <pro>Dùng không giới hạn</pro> từ €{price}/tháng.",
      },
    },
  },
  upsell: {
    label: "Lưu kết quả",
    title: "Kết quả này chỉ được lưu trong trình duyệt này.",
    body: "Đăng nhập miễn phí để lưu vào tài khoản và xem trên mọi thiết bị.",
    bodyExtra: {
      other:
        "Đăng nhập miễn phí để lưu vào tài khoản và xem trên mọi thiết bị, đồng thời nhận thêm {n} câu trả lời được chấm điểm.",
    },
    cta: "Đăng nhập để lưu",
  },
  pricing: {
    title: "Luyện thi YKI với Pro",
    lead: "Một gói, ba cách thanh toán. Tính năng đều như nhau.",
    freePlan: "Gói miễn phí: {summary} ({anon} câu đầu không cần tài khoản), kèm một phần phản hồi.",
    billingMissing: "Chưa cấu hình thanh toán. Hãy thêm {key} và {secret} vào {env}.",
    monthly: {
      title: "Pro · Theo tháng",
      per: "/ tháng",
      note: "Hủy bất cứ lúc nào.",
      cta: "Mua Pro theo tháng",
    },
    yearly: {
      title: "Pro · Theo năm",
      per: "/ năm",
      note: "€{price} mỗi tháng — rẻ hơn khoảng 30% so với gói tháng.",
      badge: "Tiết kiệm nhất",
      cta: "Mua Pro theo năm",
    },
    featureUnlimited: {
      total: "Không giới hạn câu trả lời được AI chấm điểm (gói miễn phí có {n})",
      week: "Không giới hạn câu trả lời được AI chấm điểm (gói miễn phí có {n} mỗi tuần)",
      day: "Không giới hạn câu trả lời được AI chấm điểm (gói miễn phí có {n} mỗi ngày)",
    },
    features: [
      "Phản hồi đầy đủ: sửa mọi lỗi và trau chuốt câu trả lời của bạn",
      "Trình độ YKI, phần sửa lỗi và câu trả lời mẫu mỗi lần",
      "Luyện mọi dạng bài, bao nhiêu lần tùy thích",
      "Thống kê tiến bộ: loại lỗi, kỹ năng và trình độ theo từng dạng bài",
      "Bài thi thử đầy đủ theo đúng định dạng kỳ thi thật, kèm trình độ tổng thể",
    ],
    currentManage: "Gói hiện tại · Quản lý",
    switchInBilling: "Đổi trong cài đặt thanh toán",
    openingCheckout: "Đang mở trang thanh toán…",
    checkoutError: "Không thể bắt đầu thanh toán. Vui lòng thử lại.",
    billingError: "Không thể mở trang thanh toán. Vui lòng thử lại.",
    footSignedIn: "Giá đã bao gồm VAT. Thanh toán được Stripe xử lý an toàn.",
    footSignedOut:
      "Bạn sẽ đăng nhập trước (một lần nhấp với Google) để Pro được gắn với tài khoản của bạn. Giá đã bao gồm VAT. Thanh toán được Stripe xử lý an toàn.",
  },
  prepPass: {
    once: { other: "một lần · {n} ngày Pro" },
    runsUntil: {
      other: "Gói của bạn có hiệu lực đến {date}. Mua thêm một gói sẽ cộng thêm {n} ngày sau ngày đó.",
    },
    pitch: "Toàn bộ tính năng Pro trong thời gian ôn thi. Thanh toán một lần bằng thẻ hoặc MobilePay. Không tự động gia hạn.",
    buy: "Mua gói",
    buyAnother: "Mua thêm gói",
  },
};

export default vi;
