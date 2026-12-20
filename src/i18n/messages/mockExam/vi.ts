import type en from "./en";

const vi: typeof en = {
  label: "Thi thử · Pro",
  sections: {
    kerronta: {
      name: "Kể chuyện",
      inSentence: "kể chuyện",
      description: "Tự nói về một chủ đề quen thuộc.",
    },
    puhelu: {
      name: "Hội thoại",
      inSentence: "hội thoại",
      description: "Hai cuộc hội thoại mô phỏng, chẳng hạn gọi điện để giải quyết một việc.",
    },
    tilanne: {
      name: "Tình huống",
      inSentence: "tình huống",
      description: "Phản ứng nhanh với các tình huống ngắn hằng ngày, mỗi tình huống khoảng nửa phút.",
    },
    mielipide: {
      name: "Ý kiến",
      inSentence: "ý kiến",
      description: "Nêu ý kiến của bạn về một chủ đề và giải thích lý do.",
    },
  },
  format: {
    heading: "Cấu trúc bài thi",
    taskCount: { other: "{n} bài" },
    taskSingle: "Bài {n}",
    taskRange: "Bài {first}–{last}",
    timing: "{prep} để suy nghĩ, {speak} để nói",
    seconds: "{n} giây",
    minutes: "{n} phút",
    each: "Mỗi bài: {timing}",
    totalMinutes: { other: "(tổng cộng {n} phút)" },
    summary:
      "{count} bài, khoảng {minutes} phút suy nghĩ và nói. Thứ tự giống bài thi nói trình độ trung cấp.",
  },
  locked: {
    title: "Luyện toàn bộ bài thi nói",
    lead: "Bài thi thử gồm cả bốn phần của bài thi nói trình độ trung cấp liên tiếp nhau, tính giờ như thi thật, và kết thúc với một mức tổng thể từ 1 đến 6 cùng nhận xét đầy đủ cho từng câu trả lời. Bài thi mất khoảng {minutes} phút và thuộc gói Pro.",
    getPro: "Nâng cấp Pro",
    practiseSingle: "Luyện từng bài riêng",
    priceFrom: "Pro từ €{price}/tháng.",
    alreadyPro: "Bạn đã có Pro? <link>Đăng nhập</link>",
  },
  intro: {
    title: "Làm bài thi nói từ đầu đến cuối",
    lead: "Cả bốn phần của bài thi nói trình độ trung cấp trong một lần, mỗi lần đều có bài mới. Cuối cùng bạn nhận được mức tổng thể và nhận xét đầy đủ cho từng câu trả lời.",
    beforeHeading: "Trước khi bắt đầu",
    tips: {
      quiet:
        "Hãy dành khoảng {minutes} phút ở nơi yên tĩnh. Không có nút tạm dừng, giống như khi thi thật.",
      automatic: "Ghi âm tự bắt đầu khi hết thời gian suy nghĩ và tự dừng khi hết thời gian nói.",
      speakUp: "Hãy nói gì đó ở mỗi bài. Câu trả lời ngắn vẫn được điểm cao hơn im lặng.",
      background:
        "Câu trả lời được chấm ở chế độ nền trong khi bạn làm tiếp, nên không phải chờ giữa các bài.",
    },
    start: "Bắt đầu thi thử",
    micNote: "Trình duyệt sẽ xin quyền dùng micrô.",
    micError: "Không dùng được micrô. Hãy cho phép truy cập micrô trong trình duyệt rồi thử lại.",
  },
  exam: {
    progress: "Thi thử · Bài {n}/{total}",
    quit: "Thoát bài thi",
    confirmQuit: "Thoát bài thi thử? Các câu trả lời bạn đã làm vẫn được lưu trong lịch sử.",
    timer: "Đồng hồ",
    recording: "Đang ghi âm",
    thinking: "Thời gian suy nghĩ",
    stopsOnItsOwn: "Ghi âm sẽ tự dừng khi hết giờ.",
    startsOnItsOwn: "Ghi âm sẽ tự bắt đầu lúc 0:00.",
    finishAndGoOn: "Xong và làm tiếp",
    finishExam: "Hoàn thành bài thi",
    startNow: "Bắt đầu nói ngay",
    part: "Phần {part} · {name}",
    partOf: "Phần {part} · {name} · {index}/{count}",
  },
  results: {
    label: "Thi thử · Kết quả",
    title: "Kết quả phần nói của bạn",
    rating: "Đang chấm câu trả lời",
    progress: "Đã chấm {settled}/{total} câu trả lời. Việc này mất khoảng một phút.",
    noneRated: "Không chấm được câu trả lời nào. Hãy thử lại bên dưới.",
    someFailed: {
      other:
        "{n} câu trả lời không chấm được và không được tính vào mức tổng thể. Hãy thử lại bên dưới.",
    },
    everyAnswer: "Tất cả câu trả lời",
    viewHistory: "Xem lịch sử",
    again: "Làm bài thi thử khác",
    overall: "Mức tổng thể",
    meets: "Đạt trình độ trung cấp",
    below: "Dưới trình độ trung cấp",
    solidPass: "Đạt chắc chắn trình độ trung cấp",
    pass: "Đạt trình độ trung cấp",
    notYet: "Chưa đạt trình độ trung cấp",
    average: "Điểm trung bình của bốn phần: {average}. Mỗi phần được tính như nhau.",
    spread:
      "Phần mạnh nhất của bạn là {best} ({bestName}) và phần cần luyện thêm là {worst} ({worstName}).",
    ratingStatus: "Đang chấm",
    noSpeech: "Không có giọng nói · 1 / 6",
    notRated: "Chưa chấm",
    silentNote: "Chúng tôi không nghe thấy gì trong câu trả lời này, nên nó được tính là mức 1.",
    retry: "Chấm lại",
  },
  errors: {
    freeLimit: "Bạn đã dùng hết lượt trả lời miễn phí được chấm. Nâng cấp Pro để dùng không giới hạn.",
    signInRequired:
      "Bạn đã dùng hết lượt trả lời không cần tài khoản. Hãy đăng nhập (miễn phí) để có thêm lượt và lưu kết quả.",
    transcribeLimit: "Bạn đã đạt giới hạn ghi âm hôm nay. Hãy quay lại vào ngày mai.",
  },
};

export default vi;
