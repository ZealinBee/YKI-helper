import type en from "./en";

const vi: typeof en = {
  categories: {
    kerronta: { name: "Tường thuật", description: "Tự nói về một chủ đề." },
    mielipide: { name: "Ý kiến", description: "Nêu ý kiến của bạn về một chủ đề và giải thích lý do." },
    tilanne: { name: "Tình huống", description: "Phản ứng nhanh với một tình huống ngắn hằng ngày." },
    puhelu: {
      name: "Cuộc gọi",
      description: "Giải quyết một việc hoặc trả lời câu hỏi trong cuộc gọi mô phỏng.",
    },
  },
  mistakes: {
    case: {
      name: "Cách của danh từ",
      description: "Cách partitive, genitive, các cách chỉ nơi chốn và cách của tân ngữ.",
    },
    verb: {
      name: "Dạng động từ",
      description: "Thì, ngôi, thức, bị động, phủ định và nguyên mẫu.",
    },
    word_form: {
      name: "Dạng từ",
      description: "Biến đổi phụ âm, gốc từ, số nhiều và hậu tố sở hữu.",
    },
    agreement: {
      name: "Hòa hợp",
      description: "Chủ ngữ và động từ, hoặc tính từ và danh từ, không khớp nhau.",
    },
    word_order: { name: "Trật tự từ", description: "Các từ được xếp theo thứ tự không tự nhiên." },
    word_choice: { name: "Chọn từ", description: "Từ hoặc cách diễn đạt sai hay không tự nhiên." },
    structure: {
      name: "Cấu trúc câu",
      description: "Thiếu hoặc thừa từ, liên từ và mệnh đề.",
    },
    other: { name: "Khác", description: "Những lỗi không thuộc các nhóm khác." },
  },
  criteria: {
    fluency: "Độ trôi chảy",
    vocabulary: "Từ vựng",
    grammar: "Ngữ pháp",
    task: "Hoàn thành nhiệm vụ",
  },
  bands: {
    basic: "Cơ bản",
    intermediate: "Trung cấp",
    advanced: "Nâng cao",
  },
  language: {
    label: "Ngôn ngữ",
    choose: "Chọn ngôn ngữ của trang web",
  },
  legalEnglishOnly: "Trang này chỉ có bằng tiếng Anh. Văn bản tiếng Anh là văn bản có hiệu lực.",
  errors: {
    generic: "Đã xảy ra lỗi. Vui lòng thử lại.",
  },
};

export default vi;
