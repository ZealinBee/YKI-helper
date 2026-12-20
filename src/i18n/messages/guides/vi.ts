import { pluralForms } from "../../i18n";
import type en from "./en";

const vi: typeof en = {
  seconds: "{n} giây",

  taskTypes: {
    kerronta: {
      heading: "Bài kể chuyện",
      intro:
        "Trong bài kerronta, bạn tự nói về một chủ đề quen thuộc, chẳng hạn như nhà của bạn, một sở thích, một chuyến đi hay một người quan trọng. Bạn có thời gian suy nghĩ, sau đó nói liên tục trong khi bài thi ghi âm câu trả lời của bạn.",
      tips: {
        shape: {
          title: "Tạo bố cục rõ ràng",
          text: "Mở đầu bằng một câu nêu chủ đề, trình bày hai hoặc ba ý kèm chi tiết, rồi kết thúc bằng một câu kết ngắn.",
        },
        outline: {
          title: "Dùng các câu hỏi gợi ý làm dàn ý",
          text: "Các gợi ý bên dưới đề bài chính là những gì giám khảo mong muốn nghe. Trả lời lần lượt từng câu, bạn sẽ hiếm khi bị hết ý.",
        },
        connect: {
          title: "Nối các câu với nhau",
          text: "Từ nối giúp bạn nói trôi chảy hơn và thể hiện cấu trúc câu ở trình độ trung cấp.",
        },
        tenses: {
          title: "Chú ý thì của động từ",
          text: "Kể chuyện trong quá khứ cần dùng thì quá khứ (imperfekti). Lẫn lộn thì hiện tại và quá khứ là một trong những lỗi phổ biến nhất khi kể chuyện.",
        },
      },
    },
    mielipide: {
      heading: "Bài nêu ý kiến",
      intro:
        "Trong bài mielipide, bạn nêu ý kiến của mình về một chủ đề và giải thích lý do, ví dụ làm việc từ xa, điện thoại trong trường học hay sống ở thành phố so với nông thôn. Giám khảo muốn nghe một quan điểm rõ ràng có lý lẽ đi kèm.",
      tips: {
        opinionFirst: {
          title: "Nói suy nghĩ của bạn trước",
          text: "Nêu ý kiến ngay ở câu đầu tiên để giám khảo biết lập trường của bạn.",
        },
        reasons: {
          title: "Đưa ra hai hoặc ba lý do",
          text: "Minh họa mỗi lý do bằng một ví dụ ngắn từ cuộc sống hằng ngày. Chính lý do và ví dụ giúp câu trả lời tăng từ trình độ 3 lên trình độ 4.",
        },
        otherSide: {
          title: "Nhắc đến mặt còn lại",
          text: "Nhắc ngắn gọn đến một quan điểm khác cho thấy bạn sử dụng ngôn ngữ phong phú hơn.",
        },
        conclusion: {
          title: "Kết thúc bằng một kết luận",
          text: "Cuối cùng, nhắc lại ý kiến của bạn trong một câu.",
        },
      },
    },
    tilanne: {
      heading: "Bài tình huống",
      intro:
        "Trong bài tilanne, bạn nghe một tình huống ngắn hằng ngày và phản hồi như thể bạn thật sự đang ở đó: nhờ giúp đỡ ở hiệu thuốc, xin lỗi hàng xóm hay trả lời một người bạn. Thời gian suy nghĩ và thời gian nói đều ngắn, nên bạn cần phản hồi nhanh và tự nhiên.",
      tips: {
        act: {
          title: "Hành động, đừng mô tả",
          text: "Hãy nói với người trong tình huống, đừng nói về tình huống. Nói đúng những gì bạn thật sự sẽ nói.",
        },
        brief: {
          title: "Ngắn gọn nhưng đầy đủ",
          text: "Thường hai hoặc ba câu là đủ, nhưng chúng phải làm đúng điều đề bài yêu cầu: đề nghị, phàn nàn, xin lỗi, cảm ơn hoặc gợi ý.",
        },
        politeness: {
          title: "Lịch sự cho phù hợp",
          text: "Với người lạ và ở nơi cung cấp dịch vụ, các dạng điều kiện lịch sự nghe rất tự nhiên và cho thấy bạn nắm vững tiếng Phần Lan.",
        },
        startNow: {
          title: "Bắt đầu ngay",
          text: "Việc ghi âm bắt đầu khi hết thời gian suy nghĩ. Hãy mở đầu bằng một lời chào hoặc một từ cảm thán để có thêm một giây mà không bị im lặng.",
        },
      },
    },
    puhelu: {
      heading: "Bài gọi điện thoại",
      intro:
        "Trong bài puhelu, bạn giải quyết một việc qua cuộc gọi điện thoại mô phỏng: đặt chỗ, hỏi về một sản phẩm hay sắp xếp một cuộc hẹn. Đề bài liệt kê những gì bạn phải nói, và giám khảo kiểm tra xem có đủ từng ý hay không.",
      tips: {
        open: {
          title: "Mở đầu như một cuộc gọi thật",
          text: "Trong vài giây đầu, hãy chào hỏi, giới thiệu bạn là ai và lý do bạn gọi.",
        },
        coverAll: {
          title: "Nói đủ mọi ý trong đề bài",
          text: "Biến mỗi yêu cầu thành một câu hoặc một câu hỏi, theo đúng thứ tự. Bỏ sót một ý sẽ bị trừ nhiều hơn một lỗi ngữ pháp nhỏ.",
        },
        questions: {
          title: "Đặt câu hỏi thật",
          text: "Câu hỏi cho thấy bạn có thể duy trì một cuộc hội thoại, không chỉ độc thoại.",
        },
        close: {
          title: "Kết thúc lịch sự",
          text: "Tóm tắt những gì hai bên đã thống nhất và kết thúc cuộc gọi.",
        },
      },
    },
  },

  tips: {
    heading: "Cách trả lời bài {label}",
    newToExam: "Lần đầu thi? Hãy đọc <link>hướng dẫn về phần thi nói YKI</link>.",
  },

  related: {
    heading: "Thêm bài {label}",
    all: pluralForms({ other: "Tất cả {n} bài {type}" }),
  },

  hub: {
    breadcrumbHome: "Thi nói YKI",
    breadcrumbTaskType: "Dạng bài",
    tasks: "Số bài",
    thinkingTime: "Thời gian suy nghĩ",
    speakingTime: "Thời gian nói",
    startWith: "Bắt đầu với “{title}”",
    browseAll: pluralForms({ other: "Xem tất cả {n} bài" }),
  },

  speaking: {
    taskTypes: {
      heading: "Bốn dạng bài thi nói YKI",
      intro:
        "Phần thi nói YKI trình độ trung cấp (<fi>keskitaso</fi>) được ghi âm trong phòng thu ngôn ngữ, không có người đối thoại trực tiếp. Mỗi bài ở đây thuộc một trong bốn dạng bài của kỳ thi và dùng đúng thời gian suy nghĩ và thời gian nói của kỳ thi. <link>Đọc toàn bộ hướng dẫn</link>.",
      meta: pluralForms({ other: "{n} bài · suy nghĩ {prep} giây · nói {speak}" }),
    },
    plans: {
      heading: "Bắt đầu miễn phí, dùng Pro khi bạn sắp thi",
      intro:
        "Dùng thử mà không cần tài khoản. Khi kỳ thi đến gần, Pro cho bạn luyện tập không giới hạn và chỉ rõ những lỗi bạn cần khắc phục.",
      free: {
        name: "Miễn phí",
        price: "0 €",
        answers: "{summary} ({anon} câu đầu không cần tài khoản)",
        feedback: "Trình độ YKI của bạn, 3 chỗ sửa đầu tiên và mẹo",
        timings: "Mọi dạng bài, với thời gian giống hệt kỳ thi",
      },
      pro: {
        price: "{n} €",
        per: "/ tháng, hoặc {yearly} € một năm",
        unlimited: "Không giới hạn câu trả lời được chấm điểm",
        corrections: "Mọi chỗ sửa, và câu trả lời của chính bạn được trau chuốt lại",
        stats: "Thống kê: lỗi bạn hay mắc nhất, các kỹ năng và trình độ theo thời gian",
        mockExams: "Đề thi thử đầy đủ với trình độ tổng thể",
        cta: "Xem Pro",
      },
    },
  },

  freeSummary: {
    total: pluralForms({ other: "{n} câu trả lời được chấm điểm miễn phí" }),
    week: pluralForms({ other: "{n} câu trả lời được chấm điểm miễn phí mỗi tuần" }),
    day: pluralForms({ other: "{n} câu trả lời được chấm điểm miễn phí mỗi ngày" }),
  },

  yki: {
    updated: "Hướng dẫn · Cập nhật {date}",
    title: "Giải thích phần thi nói YKI",
    lead: "Mọi điều bạn cần biết về phần thi nói của kỳ thi YKI trình độ trung cấp (<fi>puhumisen osakoe</fi>): đề bài trông như thế nào, bạn có bao nhiêu thời gian, cách chấm điểm và cách chuẩn bị.",
    what: {
      heading: "Phần thi nói là gì",
      p1: "YKI (<fi>Yleinen kielitutkinto</fi>, Chứng chỉ Quốc gia về Năng lực Ngôn ngữ) là kỳ thi ngôn ngữ quốc gia của Phần Lan dành cho người lớn. Kỳ thi có bốn phần (nói, nghe hiểu, viết và đọc hiểu) và mỗi phần được đánh giá trình độ riêng.",
      p2: "Ở trình độ trung cấp (<fi>keskitaso</fi>), phần thi nói diễn ra trong phòng thu ngôn ngữ. Bạn nghe và đọc từng đề bài, có một chút thời gian suy nghĩ, và câu trả lời của bạn được ghi âm. Không có ai để trò chuyện cùng, nên bạn phải tự mình nói tiếp, và đó chính là lý do luyện nói thành tiếng lại hữu ích đến vậy.",
    },
    tasks: {
      heading: "Bốn dạng bài",
      intro: "Thời gian dưới đây là mức thông thường cho từng dạng bài, dựa trên các đề mẫu chính thức.",
      thinking: "Suy nghĩ {prep} giây",
      speaking: "Nói {speak}",
      link: pluralForms({ other: "{n} bài luyện tập và mẹo" }),
    },
    levels: {
      heading: "Các trình độ hoạt động thế nào",
      intro:
        "YKI dùng thang sáu trình độ, chia thành ba cấp thi. Trong kỳ thi trung cấp, mỗi phần được chấm trình độ 3 hoặc 4; nếu kết quả dưới trình độ 3, phần đó không đạt. Các trình độ YKI tương ứng gần đúng với thang CEFR của châu Âu.",
      colTestLevel: "Cấp thi",
      colYkiLevels: "Trình độ YKI",
      colCefr: "Tương đương CEFR",
      outro:
        "Giám khảo đánh giá bạn hoàn thành từng bài tốt đến đâu, nói trôi chảy và dễ hiểu đến mức nào, cũng như độ phong phú và chính xác của từ vựng và ngữ pháp. Một câu trả lời trình độ 4 thường đáp ứng mọi yêu cầu của đề bài, liên kết ý bằng lý do và ví dụ, và nói liền mạch không ngắt quãng lâu.",
    },
    citizenship: {
      heading: "YKI và quốc tịch Phần Lan",
      body: "Để nhập quốc tịch Phần Lan, bạn cần ít nhất trình độ khá (trình độ 3) tiếng Phần Lan hoặc tiếng Thụy Điển, và chứng chỉ YKI trung cấp là cách chứng minh thông thường. Cục Di trú Phần Lan quyết định kết quả phần thi nào được công nhận, và quy định đã thay đổi theo thời gian, vì vậy hãy xem <link>yêu cầu về năng lực ngôn ngữ của Migri</link> trước khi đăng ký thi.",
    },
    prepare: {
      heading: "Cách chuẩn bị",
      aloud:
        "<b>Luyện nói thành tiếng và bấm giờ.</b> Nghĩ ra câu trả lời không giống với nói ra câu trả lời. Hãy dùng đúng thời gian suy nghĩ và thời gian nói để nhịp độ của kỳ thi trở nên quen thuộc.",
      frames:
        "<b>Học thuộc vài mẫu câu cho từng dạng bài.</b> Những câu mở đầu như <fi>“Minun mielestäni…”</fi> hay <fi>“Soitan, koska…”</fi> giúp bạn bắt đầu tự tin.",
      fix: "<b>Nghe lại và sửa từng lỗi một.</b> Hầu hết người học lặp lại vài lỗi giống nhau, thường là cách (case) sau động từ và các dạng thì quá khứ. Sửa những lỗi đó giúp bạn tăng trình độ nhanh hơn là học từ mới.",
      range:
        "<b>Luyện đủ mọi chủ đề.</b> Kỳ thi lấy chủ đề từ đời sống hằng ngày: nhà ở, công việc, học tập, sức khỏe, dịch vụ, du lịch, thời gian rảnh và môi trường. {count} bài luyện tập ở đây bao quát tất cả các chủ đề đó.",
      cta: "Bắt đầu luyện tập",
    },
    faq: {
      heading: "Câu hỏi thường gặp",
      timingItem: "{label} ({type}): khoảng {prep} giây suy nghĩ và {speak} để nói",
      timingSeparator: "; ",
      items: {
        what: {
          q: "Kỳ thi YKI là gì?",
          a: "YKI (Yleinen kielitutkinto, Chứng chỉ Quốc gia về Năng lực Ngôn ngữ) là kỳ thi ngôn ngữ quốc gia của Phần Lan dành cho người lớn, do Cơ quan Giáo dục Quốc gia Phần Lan (Opetushallitus) tổ chức. Kỳ thi có ba cấp (cơ bản, trung cấp và cao cấp) và gồm bốn phần: nói, nghe hiểu, viết và đọc hiểu. Mỗi phần được đánh giá trình độ riêng.",
        },
        happens: {
          q: "Phần thi nói YKI diễn ra như thế nào?",
          a: "Ở trình độ trung cấp, bạn làm phần thi nói một mình trong phòng thu ngôn ngữ. Bạn nghe và đọc các đề bài ngắn, có một chút thời gian suy nghĩ, và câu trả lời bằng lời của bạn được ghi âm. Không có người đối thoại trực tiếp. Các dạng bài gồm kể chuyện (kerronta), nêu ý kiến (mielipide), phản ứng với tình huống hằng ngày (tilanne) và hội thoại mô phỏng như gọi điện thoại (puhelu).",
        },
        scored: {
          q: "Phần thi nói YKI được chấm điểm thế nào?",
          a: "Giám khảo được đào tạo sẽ nghe bản ghi âm của bạn sau đó và chấm phần thi nói theo thang trình độ 1–6. Trong kỳ thi trung cấp, kết quả là trình độ 3 hoặc 4; dưới 3 thì phần thi không đạt. Giám khảo đánh giá bạn hoàn thành từng bài tốt đến đâu, nói trôi chảy và dễ hiểu đến mức nào, cũng như độ phong phú và chính xác của từ vựng và ngữ pháp.",
        },
        citizenship: {
          q: "Tôi cần trình độ YKI nào để nhập quốc tịch Phần Lan?",
          a: "Để nhập quốc tịch Phần Lan, bạn cần ít nhất trình độ khá (trình độ 3) tiếng Phần Lan hoặc tiếng Thụy Điển, và chứng chỉ YKI trung cấp là cách chứng minh thông thường. Cục Di trú Phần Lan (Migri) quyết định kết quả phần thi nào được công nhận, và quy định của cơ quan này đã thay đổi theo thời gian, vì vậy hãy xem trang yêu cầu về năng lực ngôn ngữ của Migri trước khi đăng ký thi.",
        },
        timing: {
          q: "Tôi có bao nhiêu thời gian để suy nghĩ và nói trong mỗi bài?",
          a: "Điều này tùy vào dạng bài. Dựa trên các đề mẫu chính thức: {timings}. Bài tình huống cố ý được làm ngắn, vì vậy hãy luyện trả lời ngay lập tức.",
        },
        accuracy: {
          q: "Điểm do AI chấm chính xác đến mức nào?",
          a: "Điểm do AI chấm là ước tính dựa trên mô tả các trình độ YKI, không phải kết quả chính thức. Nó hữu ích nhất cho việc luyện tập: thấy các lỗi ngữ pháp bạn hay lặp lại, nghe phiên bản trau chuốt của chính câu trả lời của bạn, và theo dõi xem bạn có đang tiến từ trình độ 3 lên trình độ 4 hay không.",
        },
        free: {
          q: "{site} có miễn phí không?",
          a: "Bạn có thể bắt đầu miễn phí: bạn nhận được {summary}, trong đó {anon} câu đầu không cần tài khoản. Pro cho bạn không giới hạn câu trả lời được chấm điểm, nhận xét đầy đủ, thống kê và đề thi thử với giá {monthly} € mỗi tháng hoặc {yearly} € mỗi năm. Bản ghi âm của bạn chỉ được lưu trong trình duyệt của bạn. Nếu bạn đăng nhập, bản chép lời và nhận xét cũng được lưu vào tài khoản để bạn xem lại trên mọi thiết bị.",
        },
      },
    },
    sources:
      "Nguồn chính thức: <oph>Cơ quan Giáo dục Quốc gia Phần Lan (YKI)</oph>, <results>kết quả YKI</results>, <examples>đề mẫu (Đại học Jyväskylä)</examples>. {site} là công cụ luyện tập độc lập và không liên kết với kỳ thi YKI.",
  },
};

export default vi;
