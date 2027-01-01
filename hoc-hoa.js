// Cách giữ hòa và những chỗ dễ đi sai của từng thế cờ tàn. Lời giảng tự soạn. Đường đi tính bằng bảng cờ tàn (tính hết mọi cách xếp quân), loại đông quân thì nhờ Pikafish.
// tom: tóm tắt; tat: có khi đây là loại Đỏ luôn thắng; hinh: các hình hòa [Đỏ thử từng cách, Đen đáp]; sai: [[thứ tự nước sai, cả đường đi, nước đúng, vì sao, '', 1 nếu về tới hình hòa]]; doi: thế đối chiếu
export const HOA = {
  tot1a: {
    tom: 'Đỏ thắng, trừ khi để Tốt xuống đáy.',
    y: 'Tốt còn cao thì Tướng trơ luôn thua. Chỉ có hai đường thành hòa: Tốt bị Tướng ăn mất, hoặc Tốt xuống tới hàng đáy.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 85% số thế là thắng.',
    hinh: [
      { ten: 'Tốt đã xuống đáy (Tốt lụt)', f: '5P3/9/4k4/9/9/9/9/9/3K5/9', y: 'Tốt ở đáy chỉ còn đi ngang, không với tới hàng hai và hàng ba của cung. Tướng Đen đi lại ở đó nên không bao giờ hết nước.',
        buoc: ['Chờ cho Tốt xuống tới đáy.', 'Tướng Đen ở hàng hai hoặc hàng ba của cung, tránh hàng đáy.', 'Cứ lên xuống một ô. Tướng Đỏ nhìn thẳng lộ nào thì tránh lộ đó.'],
        bien: ['f9e9 e7e8 e9d9 e8e7 d9c9 e7e8 c9b9 e8e7', 'f9g9 e7e8 g9f9 e8e7 f9e9 e7e8 e9d9 e8e7', 'd1d2 e7e8 f9g9 e8e7 g9h9 e7e8 h9i9 e8e7'] },
    ],
    sai: [
      [0, 'f8f9 e7e8 d1d2 e8e7', 'd1d0', 'Tốt xuống đáy là thành Tốt lụt. Từ đây đánh mãi cũng không thắng.', '', 1],
      [4, 'd1d0 e7f7 f8e8 f7e7 d0d1 e7e8', 'e8d8', 'Tướng Đen đang bắt Tốt mà Đỏ lại đi nước chờ. Mất Tốt là hòa.', '', 1],
      [6, 'd1d0 e7f7 f8e8 f7e7 e8d8 e7f7 d8d9 f7e7 d9e9 e7e8', 'd0e0', 'Sắp thắng mà đẩy Tốt xuống đáy thì cũng hỏng, lại thành Tốt lụt.', '', 1],
    ],
  },
  tot1b: {
    tom: 'Hòa chắc: Tốt ở đáy thì Đen khó mà thua được.',
    y: 'Tốt đã xuống đáy thì mọi cách xếp đều hòa. Đen chỉ thua khi Tốt còn cao, như thế Một Tốt thắng Tướng trơ. Vì vậy lúc cầm Đỏ, đừng bao giờ vội đẩy Tốt xuống đáy.',
    doi: 'tot1a',
  },
  tot1c: {
    tom: 'Đỏ đi trước thì thắng, nhưng chậm một nước là hòa.',
    y: 'Một Tốt gặp một Sĩ thường là hòa. Đen chỉ cần một trong hai hình: Tướng và Sĩ đứng sát nhau, hoặc Sĩ nằm ở góc đáy còn Tướng lên cao bên kia. Đỏ thắng được ở đây vì hai quân Đen đang xa nhau.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 8% số thế là thắng.',
    hinh: [
      { ten: 'Tướng và Sĩ đứng sát nhau', f: '4k4/4a4/9/4P4/9/9/9/9/9/4K4', y: 'Sĩ ở tâm cung có Tướng đỡ nên Tốt không ăn được. Tốt bước vào góc nào của cung cũng bị Sĩ canh.',
        buoc: ['Việc gấp nhất là đưa Sĩ về tâm cung.', 'Sĩ ở tâm cung, Tướng đứng sát để đỡ.', 'Tốt sang bên nào thì Tướng tránh sang bên kia, Sĩ lên xuống để đổi nước.'],
        bien: ['e6e7 e8d9 e0e1 e9f9 e7f7 d9e8 f7e7 e8d9 e7d7 d9e8 d7d8', 'e6d6 e9f9 d6e6 f9e9 e6e7 e8d9 e0e1 e9f9 e7f7 d9e8 f7e7', 'e6f6 e9d9 f6e6 d9e9 e6e7 e8d9 e0e1 e9f9 e7f7 d9e8 f7e7', 'e0e1 e9d9 e6e7 e8f9 e7d7 f9e8 d7c7 d9e9'] },
      { ten: 'Sĩ ở góc đáy, Tướng lên cao bên kia', f: '3a5/5k3/9/4P4/9/9/9/9/9/4K4', y: 'Đây là hình chắc nhất: Tốt đứng chỗ nào cũng không thắng được. Tốt chỉ đuổi được một quân, quân kia vẫn còn nước để đi.',
        buoc: ['Sĩ lùi về góc đáy.', 'Tướng lên hàng hai hoặc hàng ba, khác bên với Sĩ.', 'Tướng và Sĩ thay nhau đổi nước, đừng để quân nào bị dồn vào góc.'],
        bien: ['e6e7 f8f9 e7f7 d9e8 f7e7 e8d9 e7d7 f9f8', 'e6f6 d9e8 f6e6 e8d9 e6e7 f8f9 e7f7 d9e8 f7e7 e8d9 e7d7', 'e6d6 d9e8 d6e6 e8d9 e6e7 f8f9 e7f7 d9e8 f7e7 e8d9 e7d7', 'e0e1 f8f9 e6e7 f9f8 e1e2 f8f9 e7f7 d9e8 f7e7 e8d9 e7d7'] },
    ],
    sai: [
      [0, 'd0e0 d9d8 e0d0 f9e8', 'd6d7', 'Tướng vào giữa sớm quá, Tốt mất người đỡ phía sau. Tướng Đen lên một bước là Sĩ kịp về tâm cung.', '', 1],
      [2, 'd6d7 d9e9 d7e7 f9e8 d0d1 e8d9 e7f7 e9f9', 'd7d8', 'Tốt sang giữa là nhả Tướng Đen ra. Sĩ về tâm cung, Tướng đứng sát bên, thành hình hòa.', '', 1],
      [4, 'd6d7 d9e9 d7d8 f9e8 d8e8 e9e8', 'd0e0', 'Ăn Sĩ lúc Tướng còn đỡ. Tướng ăn lại Tốt, Đỏ hết quân để thắng.', '', 1],
      [6, 'd6d7 d9e9 d7d8 f9e8 d0e0 e9f9 e0d0 f9f8 d0d1 e8d9', 'd8e8', 'Phải ăn Sĩ ngay. Tướng Đỏ bỏ lộ giữa thì Tướng Đen lên cao, Sĩ lùi được về đáy.', '', 1],
    ],
  },
  tot1d: {
    tom: 'Hòa, miễn là Sĩ không rời Tướng.',
    y: 'Đen thua khi Sĩ nhảy ra xa Tướng, hoặc khi Sĩ đứng vào chỗ Tốt ăn được mà Tướng không ăn lại được. Mất Sĩ rồi thì thua như Tướng trơ.',
    doi: 'tot1c',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 8% số thế là thắng.',
    sai: [
      [1, 'e6e7 e9d9 e7e8', 'e8f9', 'Tướng bỏ Sĩ mà đi. Tốt ăn Sĩ ngay, Tướng Đen hết nước đi.'],
      [1, 'e6e7 e8d7 e0e1 e9f9 e7d7 f9f8 d7d8 f8f9 d8e8', 'e8f9', 'Sĩ nhảy lên cao, Tướng không đỡ kịp. Tốt đuổi theo ăn Sĩ rồi thắng như gặp Tướng trơ.'],
      [3, 'e6e7 e8f9 e0e1 f9e8 e7e8 e9d9 e1e2', 'e9d9', 'Sĩ quay lại đúng ô Tốt đang nhắm. Tốt ăn Sĩ, Tướng Đen không ăn lại được vì Tướng Đỏ nhìn thẳng lộ giữa.'],
    ],
  },
  tot2a: {
    tom: 'Còn một Tốt cao thì Đỏ thắng. Cả hai xuống thấp thì dễ hòa.',
    y: 'Chỉ cần một Tốt còn cao (chưa vào tới cung) và con kia chưa xuống đáy thì Đỏ luôn thắng. Hòa khi Đỏ mất một Tốt, hoặc khi cả hai Tốt cùng xuống hàng hai: lúc đó gần tám phần mười số thế là hòa.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 86% số thế là thắng.',
    hinh: [
      { ten: 'Đỏ chỉ còn một Tốt', f: '4k4/4a4/3a5/4P4/9/9/9/9/9/4K4', y: 'Hai Sĩ đỡ nhau, một Tốt vào chỗ nào cũng bị ăn.',
        buoc: ['Bắt lấy Tốt nào đi lẻ, không có quân đỡ.', 'Hai Sĩ nối nhau ở tâm cung, Tướng đứng sát.', 'Tướng né sang bên rồi về, hai Sĩ giữ nguyên hình.'],
        bien: ['e6d6 e9f9 d6e6 f9e9 e6f6 e9d9 e0d0 d9e9', 'e6f6 e9d9 e0d0 d9e9 f6e6 e9f9 e6e7 f9e9', 'e6e7 e8d9 e0f0 d9e8 f0f1 e9d9 f1e1 d9e9'] },
      { ten: 'Hai Tốt đều xuống thấp', f: '2P1k4/3Pa4/5a3/9/9/9/9/9/9/4K4', y: 'Tốt ở đáy chỉ đi ngang, Tốt ở hàng hai không với lên được Sĩ trên cao. Hai Sĩ đỡ nhau nên Đỏ hết cách.',
        buoc: ['Đừng cản Tốt đi xuống: Tốt càng thấp càng yếu.', 'Sĩ giữa có Sĩ cao đỡ, Tướng đứng ngay sau.', 'Tướng né một ô rồi về, hai Sĩ đứng yên.'],
        bien: ['c9d9 e9f9 d9c9 f9e9 d8d9 e9f9 d9e9 f9e9', 'd8d9 e9f9 d9e9 f9e9 c9b9 e9f9 b9c9 f9e9', 'c9b9 e9f9 b9c9 f9e9 c9d9 e9f9 d9c9 f9e9'] },
    ],
    sai: [
      [0, 'f6f7 e8f7 c7c8 d8e8 c8c9 e8e7 c9d9 f9e8 d9e9 e8d9', 'c7c8', 'Đẩy Tốt vào miệng Sĩ. Còn một Tốt thì không đủ thắng hai Sĩ.'],
      [0, 'c7d7 d8d7 f6e6 d7d8 e6e7 d8d9', 'c7c8', 'Tốt dâng tận chỗ Tướng mà không ai đỡ, Tướng ăn mất.', '', 1],
      [6, 'c7c8 d8d9 f0e0 e8d7 f6f7 d7e8 c8c9 d9d8 f7e7 e8d9 e7f7 f9e8 f7e7 e8f9 e0e1 d9e8', 'f7e7', 'Tốt sườn xuống đáy là hết tác dụng. Tướng Đen lên được, hai Sĩ lại đỡ nhau.'],
      [10, 'c7c8 d8d9 f0e0 e8d7 f6f7 d7e8 f7e7 e8d7 e7d7 f9e8 e0e1 e8d7 c8c9 d9d8 e1e2 d7e8 c9b9 d8d7 b9c9 d7d8', 'c8d8', 'Sĩ đang bắt Tốt mà Đỏ lại đi nước chờ. Còn một Tốt gặp một Sĩ là hòa.'],
    ],
  },
  tot2b: {
    tom: 'Hai Tốt còn cao thì Đỏ thắng. Một Tốt xuống đáy là hòa.',
    y: 'Tượng không vào được cung, nên hai Tốt đã qua sông mà còn cao thì gần như luôn thắng. Hòa khi một Tốt xuống đáy, hoặc bị Tượng, Tướng ăn mất một Tốt.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 60% số thế là thắng.',
    hinh: [
      { ten: 'Một Tốt đã xuống đáy', f: '1P7/3k5/4b4/3P5/6b2/9/9/4K4/9/9', y: 'Tốt đáy chỉ đi ngang, chỉ còn một Tốt đánh thật. Một Tốt không thắng nổi hai Tượng.',
        buoc: ['Để mặc Tốt xuống đáy.', 'Hai Tượng nối nhau, một con ở giữa cung.', 'Tướng đi qua đi lại ở hàng hai, hai Tượng đứng yên.'],
        bien: ['b9c9 d8e8 c9d9 e8d8 d9e9 d8e8 e9f9 e8d8', 'b9a9 d8d9 a9b9 d9d8 b9c9 d8e8 c9d9 e8d8', 'e2d2 d8e8 d2e2 e8d8 b9c9 d8e8 c9d9 e8d8'] },
    ],
    sai: [
      [0, 'b8b9 d8e8 d6d7 e8e9', 'd6e6', 'Tốt xuống đáy là thành Tốt lụt, chỉ còn một Tốt đánh được.', '', 1],
      [0, 'd6d7 d8d7 b8c8 g5i7 e2e1 e7c5 e1e2 c5e7 e2f2 e7c9', 'd6e6', 'Tốt vào cung khi chưa có ai đỡ, Tướng ăn mất.'],
      [4, 'd6e6 e7c5 e6f6 c5a7 f6f7 d8d7 b8c8 a7c9 c8c9 d7d8 c9b9 d8d7 b9a9 d7d8', 'b8c8', 'Tốt cao xuống sớm quá, Tướng Đen lên được hàng ba và thoát ra. Hai Tốt đều thấp nên không với tới nữa.'],
    ],
  },
  ma1a: {
    tom: 'Đỏ luôn thắng, chỉ cần đừng để mất Mã.',
    tat: 'Một Mã gặp Tướng trơ mà Đỏ đi trước thì mọi cách xếp đều thắng. Muốn hòa, Đen phải còn một Tượng đứng khác bên với Tướng, như hình dưới đây.',
    hinh: [
      { ten: 'Đen còn một Tượng, khác bên với Tướng', f: '3k2b2/9/9/9/9/5N3/9/9/9/4K4', y: 'Mã không thể vừa giữ Tướng ở bên này vừa bắt Tượng ở bên kia.',
        buoc: ['Giữ lại một Tượng, đừng để bị đổi hết.', 'Tướng một bên, Tượng một bên.', 'Mã dọa Tượng thì Tượng chạy. Mã không dọa gì thì Tướng lên xuống đổi nước.'],
        bien: ['f4g6 d9d8 g6h8 d8d9 h8f9 g9i7 f9h8 i7g5 h8f9 g5i7 f9e7', 'f4d5 d9d8 d5c7 g9e7 c7a6 e7g9 a6b8 g9i7 b8c6 d8d9 c6b8', 'f4h5 d9d8 h5g7 d8d9 g7f9 g9i7 f9h8 i7g5 h8f9 g5i7 f9e7'] },
    ],
  },
  ma1b: {
    tom: 'Đỏ luôn thắng, chỉ cần đừng để mất Mã.',
    tat: 'Một Mã gặp một Sĩ mà Đỏ đi trước thì cứ 1.000 thế thắng được 997. Mấy thế còn lại là Mã đang bị bắt hoặc bị ghim. Muốn hòa, Đen phải còn Tượng chứ không phải Sĩ.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 99,7% số thế là thắng.',
    hinh: [
      { ten: 'Đen còn Tượng thay cho Sĩ', f: '3k2b2/9/9/9/9/5N3/9/9/9/4K4', y: 'Tượng chạy được xa, còn Sĩ thì quanh quẩn trong cung. Tượng đứng khác bên với Tướng là Mã hết cách.',
        buoc: ['Khi phải bỏ một quân, bỏ Sĩ, giữ lại Tượng.', 'Tướng một bên, Tượng một bên.', 'Mã dọa Tượng thì Tượng chạy. Mã không dọa gì thì Tướng lên xuống đổi nước.'],
        bien: ['f4g6 d9d8 g6h8 d8d9 h8f9 g9i7 f9h8 i7g5 h8f9 g5i7 f9e7', 'f4d5 d9d8 d5c7 g9e7 c7a6 e7g9 a6b8 g9i7 b8c6 d8d9 c6b8', 'f4h5 d9d8 h5g7 d8d9 g7f9 g9i7 f9h8 i7g5 h8f9 g5i7 f9e7'] },
    ],
    sai: [
      [2, 'f8e6 d8d7 e6d8 d7d8', 'e6g7', 'Mã nhảy vào ô sát Tướng mà không ai đỡ, Tướng ăn mất.'],
      [12, 'f8e6 d8d7 e6g7 e8f7 g7f5 f7e8 f5d6 e8d9 d6b7 d9e8 b7c9 d7d8 c9d7 d8d7', 'c9e8', 'Ham vào gần Tướng, Mã lại bị ăn.'],
    ],
  },
  ma1c: {
    tom: 'Đỏ luôn thắng, chỉ cần đừng để mất Mã hoặc bị ghim Mã.',
    tat: 'Một Mã gặp một Sĩ mà Đỏ đi trước thì cứ 1.000 thế thắng được 997. Nhưng vẫn có bẫy: để Mã kẹt giữa hai Tướng là hòa (xem phần Đi sai là hòa).',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 99,7% số thế là thắng.',
    hinh: [
      { ten: 'Đen còn Tượng thay cho Sĩ', f: '3k2b2/9/9/9/9/5N3/9/9/9/4K4', y: 'Tượng chạy được xa, còn Sĩ thì quanh quẩn trong cung. Tượng đứng khác bên với Tướng là Mã hết cách.',
        buoc: ['Khi phải bỏ một quân, bỏ Sĩ, giữ lại Tượng.', 'Tướng một bên, Tượng một bên.', 'Mã dọa Tượng thì Tượng chạy. Mã không dọa gì thì Tướng lên xuống đổi nước.'],
        bien: ['f4g6 d9d8 g6h8 d8d9 h8f9 g9i7 f9h8 i7g5 h8f9 g5i7 f9e7', 'f4d5 d9d8 d5c7 g9e7 c7a6 e7g9 a6b8 g9i7 b8c6 d8d9 c6b8', 'f4h5 d9d8 h5g7 d8d9 g7f9 g9i7 f9h8 i7g5 h8f9 g5i7 f9e7'] },
    ],
    sai: [
      [2, 'g6f8 d9e9 e0f0 e9f9 f0f1 e8d9 f1f2 d9e8 f2f1 e8d7 f1f2 d7e8', 'e0e1', 'Tướng Đỏ sang cùng lộ với Mã. Tướng Đen đứng ngay sau Mã, Mã rời ra là hai Tướng đối mặt nên không đi được nữa. Đen cứ lên xuống Sĩ là hòa.'],
      [6, 'g6f8 d9e9 e0e1 e9d9 f8e6 e8f7 e6d8 d9d8', 'e6c7', 'Mã nhảy vào ô sát Tướng mà không ai đỡ, Tướng ăn mất.'],
    ],
  },
  ma1d: {
    tom: 'Đỏ thắng vì Tướng và Tượng Đen đang cùng một bên.',
    y: 'Một Mã gặp một Tượng thì chỉ khoảng một phần tư số thế là Đỏ thắng. Tượng đứng khác bên với Tướng là hòa, đứng cùng bên thì nguy.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 24% số thế là thắng.',
    hinh: [
      { ten: 'Tướng và Tượng khác bên', f: '2b2k3/9/9/9/9/5N3/9/9/9/4K4', y: 'Mã sang bên Tượng thì Tướng rảnh, Mã sang bên Tướng thì Tượng rảnh.',
        buoc: ['Đưa Tượng bay qua giữa sang cánh bên kia.', 'Tướng một bên, Tượng một bên.', 'Mã dọa quân nào thì quân đó chạy. Không bị dọa thì Tướng lên xuống đổi nước.'],
        bien: ['f4g6 c9a7 g6h8 f9f8 h8g6 f8f7 g6e7 f7f8 e7d9 f8f9 d9b8', 'f4d5 f9f8 d5f6 f8f9 f6d7 c9e7 d7e5 e7c9', 'f4e6 f9e9 e0f0 c9e7 e6c7 e7c9 c7d5 e9e8 d5f6 e8f8 f0e0'] },
    ],
    sai: [
      [0, 'e0e1 c9e7 f4g6 e7g9', 'f4d5', 'Đi nước chờ ở đây là chậm. Tượng bay qua giữa sang cánh bên kia, thành hình hòa.', '', 1],
      [0, 'f4e6 d9e9 e0f0 c9e7', 'f4d5', 'Mã không chặn được đường Tượng. Tướng Đen vào giữa, Tượng bay lên giữa rồi đi đâu cũng được.', '', 1],
      [4, 'f4d5 c9a7 d5b4 a7c5 b4d5 d9d8 d5c7 c5e7 c7a6 e7g9', 'b4c6', 'Mã quay lại là nhả Tượng ra. Tượng về giữa rồi sang cánh bên kia.', '', 1],
      [2, 'f4d5 c9e7 d5c7 d9d8 c7a6 e7g9', 'd5e7', 'Phải ăn Tượng ngay. Tham chiếu một nước là Tượng chạy thoát sang cánh kia.', '', 1],
    ],
  },
  ma1e: {
    tom: 'Hòa, miễn là Tướng và Tượng đứng khác bên.',
    y: 'Đen thua khi Tượng bay vào ô Mã đang nhắm, hoặc khi Tướng đi sai nhịp để Mã vừa chiếu vừa bắt Tượng. Mất Tượng là thua như Tướng trơ.',
    doi: 'ma1d',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 24% số thế là thắng.',
    sai: [
      [1, 'f4g6 g9e7 g6e7 d9e9 e0d0 e9e8 e7g8 e8f8 g8f6 f8f7 f6h7 f7e7 h7g9', 'd9d8', 'Tượng bay vào giữa đúng tầm Mã. Mất Tượng là thua.'],
      [1, 'f4g6 g9i7 g6i7 d9d8 i7h9 d8d9 h9f8 d9d8 e0e1', 'd9d8', 'Ô biên này Mã cũng với tới. Phải để Tượng yên, lấy Tướng đổi nước.'],
      [3, 'f4e6 g9e7 e6d4 d9d8 d4c6 d8d9 c6e7 d9e9 e0d0 e9e8 e7g8 e8f8 g8f6 f8f7 f6h7 f7e7 h7g9', 'e7g5', 'Tướng đi sai nhịp: Mã nhảy một nước vừa chiếu Tướng vừa bắt Tượng.'],
      [5, 'f4h3 g9i7 h3i5 d9d8 i5g6 d8d7 g6i7 d7d8 i7h9 d8d9 h9f8 d9d8 e0e1', 'i7g5', 'Mã đang bắt Tượng mà Đen lại đi Tướng.'],
    ],
  },
  phao1a: {
    tom: 'Đỏ luôn thắng khi còn Sĩ làm ngòi.',
    tat: 'Pháo có Sĩ thì Tướng trơ không giữ được. Chỉ khi Đỏ không còn Sĩ mới thành hòa.',
    hinh: [
      { ten: 'Đỏ không còn Sĩ', f: '4k4/9/9/9/9/9/9/9/7C1/5K3', y: 'Pháo phải có ngòi mới chiếu được. Tướng Đỏ không làm ngòi được vì hai Tướng không được đối mặt.',
        buoc: ['Khi đổi quân, cố đổi cho hết Sĩ của Đỏ.', 'Đỏ chỉ còn một Pháo, không Sĩ, không Tượng, không Tốt.', 'Tướng lên xuống tùy ý, chỉ tránh lộ Tướng Đỏ đang nhìn thẳng.'],
        bien: ['h1h9 e9e8 h9f9 e8e9 f9g9 e9e8 g9g8 e8e9', 'h1h8 e9e8 h8f8 e8e9 f8f9 e9e8 f9d9 e8e9', 'h1h7 e9e8 h7d7 e8e9 d7d8 e9e8 d8d9 e8e9'] },
    ],
    sai: [
      [6, 'h1h0 e9e8 f0f1 e8e9 h0e0 e9e8 e0e7 e8e7', 'f1f2', 'Pháo vào sát Tướng nên bị ăn. Mất Pháo là hết quân để thắng.'],
    ],
  },
  phao1b: {
    tom: 'Đỏ luôn thắng khi còn Sĩ làm ngòi.',
    tat: 'Pháo có Sĩ thì một Sĩ Đen cũng không giữ được. Thành hòa chỉ khi Đỏ mất Sĩ hoặc mất Pháo.',
    hinh: [
      { ten: 'Đỏ không còn Sĩ', f: '4k4/4a4/9/9/9/9/9/9/7C1/4K4', y: 'Pháo chỉ còn cách mượn chính Sĩ Đen làm ngòi, mà Tướng né sang bên là hết. Một Pháo không Sĩ không thắng được một Sĩ.',
        buoc: ['Khi đổi quân, cố đổi cho hết Sĩ của Đỏ.', 'Sĩ ở tâm cung, Tướng đứng sát.', 'Pháo ngắm lộ nào thì Tướng né sang lộ khác.'],
        bien: ['h1h9 e9f9 h9g9 f9e9 g9g8 e9f9 g8g7 f9e9', 'h1h8 e9f9 h8h9 f9e9 h9g9 e9f9 g9g8 f9e9', 'h1h7 e9d9 h7e7 d9d8 e7c7 d8d9 c7c9 d9e9'] },
    ],
    sai: [
      [2, 'h1f1 e8f7 f1f7 f8f7', 'e0e1', 'Ăn Sĩ lúc Tướng còn đỡ. Tướng ăn lại Pháo, Đỏ hết quân để thắng.'],
      [6, 'h1f1 e8f7 e0e1 f8f9 f1f7 f9f8 e1e2 f8f7', 'f7a7', 'Tướng Đen đang bắt Pháo mà Đỏ lại đi nước chờ.'],
    ],
  },
  phao1c: {
    tom: 'Đỏ luôn thắng khi còn Sĩ làm ngòi, nhưng phải kiên nhẫn.',
    tat: 'Pháo có Sĩ thì hai Sĩ Đen cũng không giữ được. Thành hòa chỉ khi Đỏ mất Sĩ hoặc mất Pháo.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 99,9% số thế là thắng.',
    hinh: [
      { ten: 'Đỏ không còn Sĩ', f: '4k4/4a4/3a5/9/9/9/9/9/1C7/4K4', y: 'Hai Sĩ nối nhau, Tướng chỉ cần né sang bên là Pháo hết ngòi.',
        buoc: ['Khi đổi quân, cố đổi cho hết Sĩ của Đỏ.', 'Hai Sĩ nối nhau ở tâm cung, Tướng đứng sát.', 'Pháo ngắm lộ nào thì Tướng né sang lộ khác, hai Sĩ đứng yên.'],
        bien: ['b1d1 e9f9 d1f1 f9e9 f1f8 e9d9 f8f6 d9e9', 'b1b9 e9d9 b9b6 d9e9 b6d6 e9f9 d6f6 f9e9', 'b1b8 e9d9 b8b6 d9e9 b6d6 e9f9 d6f6 f9e9'] },
    ],
    sai: [
      [6, 'd0e1 e8f7 e1f2 f7e8 b1e1 e8f7 e1e8 d7e8', 'e1f1', 'Pháo ăn một Sĩ nhưng Sĩ kia ăn lại. Đổi Pháo lấy Sĩ là hết quân để thắng.'],
      [12, 'd0e1 e8f7 e1f2 f7e8 b1e1 e8f7 e1f1 d7e8 f1f0 e8d7 f0f7 d7e8 f2e1 e8f7', 'f7h7', 'Sĩ Đen đang bắt Pháo mà Đỏ lại đi Sĩ nhà.'],
      [16, 'd0e1 e8f7 e1f2 f7e8 b1e1 e8f7 e1f1 d7e8 f1f0 e8d7 f0f7 d7e8 f7h7 f9e9 e0e1 e9d9 h7f7 e8f7', 'h7h0', 'Pháo quay lại đúng ô Sĩ Đen đang canh.'],
    ],
  },
  xe1a: {
    tom: 'Đỏ luôn thắng, chỉ cần đừng để mất Xe.',
    tat: 'Một Xe gặp hai Sĩ mà Đỏ đi trước thì cách xếp nào cũng thắng. Đen muốn hòa phải còn đủ hai Sĩ hai Tượng, đứng đúng hình dưới đây.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì gần như thế nào cũng thắng.',
    hinh: [
      { ten: 'Đen còn đủ hai Sĩ hai Tượng', f: '2bak4/4a4/4b4/9/9/9/9/7R1/9/4K4', y: 'Sĩ ở giữa, Tượng ở giữa, quân nào cũng có quân khác đỡ. Xe ăn con nào cũng bị ăn lại.',
        buoc: ['Giữ cho đủ hai Sĩ hai Tượng, đừng đổi lẻ.', 'Một Sĩ, một Tượng ở giữa cung; Sĩ và Tượng còn lại ở đáy.', 'Tượng đáy bay ra rồi bay về để đổi nước. Xe chiếu thì Sĩ che hoặc Tướng né.'],
        bien: ['h2c2 c9a7 c2c7 a7c9 e0e1 e9f9 e1e2 f9e9', 'h2h7 e9f9 h7h9 f9f8 h9g9 c9a7 g9g6 f8f9 g6g7 a7c9 e0e1', 'h2h9 e8f9 e0f0 d9e8 h9i9 c9a7 i9i7 a7c9 i7g7 e7c5 g7g5'] },
    ],
    sai: [
      [2, 'h1f1 f9e9 f1f9 e9f9', 'f1f0', 'Xe xuống đáy sát Tướng nên bị ăn. Mất Xe là hết quân để thắng.'],
    ],
  },
  xe1b: {
    tom: 'Đỏ luôn thắng, chỉ cần đừng để mất Xe.',
    tat: 'Một Xe gặp hai Sĩ mà Đỏ đi trước thì cách xếp nào cũng thắng. Đen muốn hòa phải còn đủ hai Sĩ hai Tượng, đứng đúng hình dưới đây.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì gần như thế nào cũng thắng.',
    hinh: [
      { ten: 'Đen còn đủ hai Sĩ hai Tượng', f: '2bak4/4a4/4b4/9/9/9/9/7R1/9/4K4', y: 'Sĩ ở giữa, Tượng ở giữa, quân nào cũng có quân khác đỡ. Xe ăn con nào cũng bị ăn lại.',
        buoc: ['Giữ cho đủ hai Sĩ hai Tượng, đừng đổi lẻ.', 'Một Sĩ, một Tượng ở giữa cung; Sĩ và Tượng còn lại ở đáy.', 'Tượng đáy bay ra rồi bay về để đổi nước. Xe chiếu thì Sĩ che hoặc Tướng né.'],
        bien: ['h2c2 c9a7 c2c7 a7c9 e0e1 e9f9 e1e2 f9e9', 'h2h7 e9f9 h7h9 f9f8 h9g9 c9a7 g9g6 f8f9 g6g7 a7c9 e0e1', 'h2h9 e8f9 e0f0 d9e8 h9i9 c9a7 i9i7 a7c9 i7g7 e7c5 g7g5'] },
    ],
    sai: [
      [6, 'h1h2 e8f7 e0f0 f9f8 h2h9 f8e8 h9e9 e8e9', 'h9f9', 'Xe vào ô sát Tướng mà không ai đỡ, Tướng ăn mất.'],
      [6, 'h1h2 e8f7 e0f0 d7e8 h2h9 f9f8 h9f9 f8f9', 'h9h8', 'Chiếu sát Tướng cũng vậy: Tướng ăn luôn Xe.'],
    ],
  },
  xe1c: {
    tom: 'Đỏ luôn thắng, chỉ cần đừng để mất Xe.',
    tat: 'Một Xe gặp hai Tượng mà Đỏ đi trước thì cách xếp nào cũng thắng. Đen muốn hòa phải còn đủ hai Sĩ hai Tượng, đứng đúng hình dưới đây.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì gần như thế nào cũng thắng.',
    hinh: [
      { ten: 'Đen còn đủ hai Sĩ hai Tượng', f: '2bak4/4a4/4b4/9/9/9/9/7R1/9/4K4', y: 'Sĩ ở giữa, Tượng ở giữa, quân nào cũng có quân khác đỡ. Xe ăn con nào cũng bị ăn lại.',
        buoc: ['Giữ cho đủ hai Sĩ hai Tượng, đừng đổi lẻ.', 'Một Sĩ, một Tượng ở giữa cung; Sĩ và Tượng còn lại ở đáy.', 'Tượng đáy bay ra rồi bay về để đổi nước. Xe chiếu thì Sĩ che hoặc Tướng né.'],
        bien: ['h2c2 c9a7 c2c7 a7c9 e0e1 e9f9 e1e2 f9e9', 'h2h7 e9f9 h7h9 f9f8 h9g9 c9a7 g9g6 f8f9 g6g7 a7c9 e0e1', 'h2h9 e8f9 e0f0 d9e8 h9i9 c9a7 i9i7 a7c9 i7g7 e7c5 g7g5'] },
    ],
    sai: [
      [2, 'b3b9 d9d8 b9g9 e7g9', 'b9e9', 'Ăn Tượng đáy lúc Tượng giữa còn đỡ. Được một Tượng mà mất Xe.'],
      [4, 'b3b9 d9d8 b9e9 e7g5 e9e7 g9e7', 'e9g9', 'Xe vào tâm Tượng, đúng ô Tượng đáy đang canh.'],
      [6, 'b3b9 d9d8 b9e9 e7g5 e9g9 g5e7 g9g5 e7g5', 'g9e9', 'Xe dừng đúng ô Tượng ăn được.'],
    ],
  },
  xe1d: {
    tom: 'Đỏ luôn thắng, chỉ cần đừng để mất Xe.',
    tat: 'Một Xe gặp hai Tượng mà Đỏ đi trước thì cách xếp nào cũng thắng. Đen muốn hòa phải còn đủ hai Sĩ hai Tượng, đứng đúng hình dưới đây.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì gần như thế nào cũng thắng.',
    hinh: [
      { ten: 'Đen còn đủ hai Sĩ hai Tượng', f: '2bak4/4a4/4b4/9/9/9/9/7R1/9/4K4', y: 'Sĩ ở giữa, Tượng ở giữa, quân nào cũng có quân khác đỡ. Xe ăn con nào cũng bị ăn lại.',
        buoc: ['Giữ cho đủ hai Sĩ hai Tượng, đừng đổi lẻ.', 'Một Sĩ, một Tượng ở giữa cung; Sĩ và Tượng còn lại ở đáy.', 'Tượng đáy bay ra rồi bay về để đổi nước. Xe chiếu thì Sĩ che hoặc Tướng né.'],
        bien: ['h2c2 c9a7 c2c7 a7c9 e0e1 e9f9 e1e2 f9e9', 'h2h7 e9f9 h7h9 f9f8 h9g9 c9a7 g9g6 f8f9 g6g7 a7c9 e0e1', 'h2h9 e8f9 e0f0 d9e8 h9i9 c9a7 i9i7 a7c9 i7g7 e7c5 g7g5'] },
    ],
    sai: [
      [4, 'h3e3 d8e8 e3e5 e8f8 e5e7 g5e7', 'e5f5', 'Hai Tượng đang đỡ nhau. Ăn con này thì con kia ăn lại Xe.'],
      [6, 'h3e3 d8e8 e3e5 g5i7 e5e7 e8f8 e7f7 f8f7', 'e7e5', 'Xe chiếu sát Tướng mà không ai đỡ, Tướng ăn mất.'],
    ],
  },
  xe1e: {
    tom: 'Đỏ luôn thắng, chỉ cần đừng để mất Xe.',
    tat: 'Một Sĩ hai Tượng vẫn thiếu một quân mới giữ được. Đen phải còn đủ hai Sĩ hai Tượng, đứng đúng hình dưới đây.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì gần như thế nào cũng thắng.',
    hinh: [
      { ten: 'Đen còn đủ hai Sĩ hai Tượng', f: '2bak4/4a4/4b4/9/9/9/9/7R1/9/4K4', y: 'Sĩ ở giữa, Tượng ở giữa, quân nào cũng có quân khác đỡ. Xe ăn con nào cũng bị ăn lại.',
        buoc: ['Giữ cho đủ hai Sĩ hai Tượng, đừng đổi lẻ.', 'Một Sĩ, một Tượng ở giữa cung; Sĩ và Tượng còn lại ở đáy.', 'Tượng đáy bay ra rồi bay về để đổi nước. Xe chiếu thì Sĩ che hoặc Tướng né.'],
        bien: ['h2c2 c9a7 c2c7 a7c9 e0e1 e9f9 e1e2 f9e9', 'h2h7 e9f9 h7h9 f9f8 h9g9 c9a7 g9g6 f8f9 g6g7 a7c9 e0e1', 'h2h9 e8f9 e0f0 d9e8 h9i9 c9a7 i9i7 a7c9 i7g7 e7c5 g7g5'] },
    ],
    sai: [
      [4, 'a2a8 e7g5 a8e8 e9f9 e8e7 c9e7', 'e8e9', 'Ăn Tượng lúc Tượng đáy còn đỡ: được một Tượng mà mất Xe.'],
      [8, 'a2a8 e7g5 a8e8 e9f9 e8e9 f9f8 e9c9 g5e7 c9c5 e7c5', 'c9c7', 'Xe dừng đúng ô Tượng ăn được.'],
    ],
  },
  xe1f: {
    tom: 'Đỏ luôn thắng, chỉ cần đừng để mất Xe.',
    tat: 'Hai Sĩ một Tượng vẫn thiếu một quân mới giữ được. Đen phải còn đủ hai Sĩ hai Tượng, đứng đúng hình dưới đây.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì gần như thế nào cũng thắng.',
    hinh: [
      { ten: 'Đen còn đủ hai Sĩ hai Tượng', f: '2bak4/4a4/4b4/9/9/9/9/7R1/9/4K4', y: 'Sĩ ở giữa, Tượng ở giữa, quân nào cũng có quân khác đỡ. Xe ăn con nào cũng bị ăn lại.',
        buoc: ['Giữ cho đủ hai Sĩ hai Tượng, đừng đổi lẻ.', 'Một Sĩ, một Tượng ở giữa cung; Sĩ và Tượng còn lại ở đáy.', 'Tượng đáy bay ra rồi bay về để đổi nước. Xe chiếu thì Sĩ che hoặc Tướng né.'],
        bien: ['h2c2 c9a7 c2c7 a7c9 e0e1 e9f9 e1e2 f9e9', 'h2h7 e9f9 h7h9 f9f8 h9g9 c9a7 g9g6 f8f9 g6g7 a7c9 e0e1', 'h2h9 e8f9 e0f0 d9e8 h9i9 c9a7 i9i7 a7c9 i7g7 e7c5 g7g5'] },
    ],
    sai: [
      [4, 'h2h7 e7g9 h7g7 d9d8 g7e7 g9e7', 'g7g9', 'Xe vào tâm Tượng, đúng ô Tượng đáy đang canh.'],
      [16, 'h2h7 e7g9 h7g7 d9d8 g7g9 d8d9 g9g7 d9d8 g7b7 d8d9 b7b8 e8d7 b8b9 d9d8 b9f9 d7e8 e0f0 e8f9', 'f9f8', 'Sĩ Đen đang bắt Xe mà Đỏ lại đi Tướng.'],
    ],
  },
  xe1g: {
    tom: 'Hòa, miễn là đủ bốn quân và đứng đúng hình.',
    y: 'Đủ quân mới là một nửa, phải đứng đúng hình nữa: Sĩ Tượng xếp lộn xộn thì Đỏ đi trước thắng tới tám phần mười số thế. Đen thua khi Tượng giữa hoặc Sĩ giữa bỏ vị trí.',
    doi: 'xe1h',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 82% số thế là thắng.',
    sai: [
      [1, 'h2h0 e7c5 h0h9', 'e8f9', 'Tượng giữa bỏ đi, Xe xuống đáy chiếu hết ngay.'],
      [1, 'h2c2 e8d7 c2c9 d7e8 c9c7 e9f9 c7e7 f9f8 e7c7 e8f9 c7c6 f9e8 c6d6 e8f7 d6d9 f7e8 d9d8 f8f9 d8e8', 'c9a7', 'Sĩ giữa bỏ đi thì Tượng giữa bị ghim, vì sau lưng nó là hai Tướng đối mặt. Xe ăn không Tượng đáy.'],
      [5, 'h2c2 c9a7 c2c7 a7c5 e0e1 c5a7 c7a7 e9f9 a7e7 f9f8 e7c7 e8f9 c7c6 f9e8 c6d6 e8f7 d6d9 f7e8 d9d8 f8f9 d8e8', 'e9f9', 'Tượng quay lại đúng ô Xe đang canh, mất không một Tượng.'],
      [5, 'h2h0 e8f9 h0h9 d9e8 h9h7 c9a7 h7e7 a7c9 e7d7 c9a7 d7c7 e9d9 c7a7 d9d8 a7a9 d8d7 a9a8 e8d9 a8a6 d9e8 a6d6', 'e8d9', 'Tượng đáy bỏ đi thì Tượng giữa hết người đỡ, Xe ăn ngay.'],
    ],
  },
  tot3a: {
    tom: 'Đỏ thắng nếu giữ được cả ba Tốt.',
    y: 'Ba Tốt phải phối hợp mới thắng được Sĩ Tượng toàn. Chỉ cần mất một Tốt là hòa: hai Tốt gặp Sĩ Tượng toàn thì hơn 90 phần trăm số thế là hòa.',
    hinh: [
      { ten: 'Đỏ chỉ còn hai Tốt', f: '2bak4/4a4/4b4/9/3P1P3/9/9/9/9/5K3', y: 'Sĩ Tượng đỡ nhau đủ cả, hai Tốt ăn con nào cũng bị ăn lại.',
        buoc: ['Bắt hoặc đổi lấy một Tốt.', 'Sĩ giữa, Tượng giữa, Sĩ và Tượng còn lại ở đáy.', 'Hai Tượng thay nhau bay ra bay về để đổi nước, hai Sĩ giữ cung.'],
        bien: ['d5d6 c9a7 f5f6 a7c9 f6e6 e7g9 e6f6 g9e7', 'f5f6 c9a7 d5d6 a7c9 f6e6 e7g9 e6f6 g9e7', 'f5e5 c9a7 d5d6 a7c9 e5e6 e7g9 e6f6 g9e7'] },
    ],
    sai: [
      [0, 'e6e7 c9e7 f0f1 e7c5 g7g8 e8f7 g8f8 d9e8 c8d8 e8d7 f1f2 c5a7 f2f1', 'c8d8', 'Đẩy Tốt vào miệng Tượng. Còn hai Tốt thì không đủ thắng.'],
      [4, 'c8d8 e7c5 g7g8 e8f7 d8e8 d9e8 f0f1 c5a7 f1f0 e9d9 f0f1 c9e7 e6d6 a7c9 g8h8 d9d8 d6e6', 'g8f8', 'Đổi Tốt lấy Sĩ quá sớm. Còn hai Tốt mà Đen vẫn đỡ được nhau.'],
      [10, 'c8d8 e7c5 g7g8 e8f7 g8f8 f7e8 e6d6 e8f7 d6d7 d9e8 f0f1 e8d7 f8g8 c5a7 g8f8 a7c5 d8c8 c5a7 f1f2 a7c5 c8d8 c9a7 d8c8', 'f0e0', 'Sĩ đang bắt Tốt. Phải đưa Tướng về lộ giữa để ghim Sĩ lại, đi chỗ khác là mất Tốt.'],
      [14, 'c8d8 e7c5 g7g8 e8f7 g8f8 f7e8 e6d6 e8f7 d6d7 d9e8 f0e0 c9a7 d8e8 f7e8 f8g8 e9d9 d7c7 d9d8 g8f8 e8d9 c7b7 a7c9 f8g8 c5e7 e0e1 e7c5 g8f8', 'd7d8', 'Tốt bỏ vị trí sát cung là nhả Tướng Đen ra, hết thế chiếu hết.'],
    ],
  },
  tot2c: {
    tom: 'Đỏ thắng vì hai Tốt còn cao và đứng sát nhau.',
    y: 'Hai Tốt vừa qua sông, còn cao thì Đỏ đi trước thắng khoảng chín phần mười số thế. Một Tốt xuống tới hàng hai thì Pháo giữ được nhiều hơn, xuống đáy thì gần như hòa chắc.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 48% số thế là thắng.',
    hinh: [
      { ten: 'Pháo giữ lộ giữa từ phía sau', f: '9/2P6/3k5/4P4/9/9/9/4c4/9/4K4', y: 'Pháo đứng chắn giữa Tướng Đỏ và Tốt giữa nên hai Tướng không nhìn thẳng nhau. Tướng Đen nhờ vậy vào được lộ giữa để chặn Tốt.',
        buoc: ['Đưa Pháo về lộ giữa ngay.', 'Pháo đứng giữa Tướng Đỏ và Tốt, Tướng Đen bám sát Tốt.', 'Tốt giữa bỏ đi thì Tướng chiếm lộ giữa. Tốt đi lẻ thì ăn.'],
        bien: ['e6d6 d7e7 d6e6 e7d7 c8b8 e2e3 e6d6 d7e7 d6e6 e7e8 e6d6', 'c8b8 e2e3 e6d6 d7e7 d6e6 e7e8 e6d6 e8f8 d6d7 e3e8 b8c8', 'e0e1 e2e3 c8b8 e3e4 b8c8 e4e5 c8b8 e5e3 b8c8 e3e4 c8b8'] },
    ],
    sai: [
      [0, 'e6e7 e9e7 f6f7 e7e6 e0e1 e8e9 f7f8 e9d9 f8e8 e6e7 e1e2 e7e6 e8e9 d9e9', 'e0e1', 'Tốt tiến sớm. Pháo lấy chính Tướng mình làm ngòi, ăn mất Tốt.'],
      [12, 'e0e1 e8f8 e6d6 e9e7 e1f1 e7a7 d6e6 f8e8 f6f7 a7a0 e6e7 e8d8 f7g7 a0a9 g7g8 a9a8 g8f8 a8f8 f1f2 d8d9 e7e8 f8f9 f2f1 f9f7 e8e9 d9e9', 'f1e1', 'Tốt ra khỏi cung là nhả Tướng Đen. Pháo kịp quay về bắt Tốt.'],
      [16, 'e0e1 e8f8 e6d6 e9e7 e1f1 e7a7 d6e6 f8e8 f6f7 a7a0 e6e7 e8d8 f1e1 a0a8 f7f8 a8f8 e7f7 f8f9 f7f8 f9e9 f8f9 e9e8 f9e9 d8d7 e1e2 e8e7', 'e7e8', 'Lấy Tốt đuổi Pháo thì Pháo chạy mất. Phải chiếu trước để giữ Pháo lại rồi mới bắt.'],
    ],
  },
  tot2d: {
    tom: 'Hòa, nhưng nước đầu phải đưa Pháo về lộ giữa.',
    y: 'Đen thua khi Pháo rời lộ giữa, hoặc khi Tướng lùi để Tốt giữa vào cung.',
    doi: 'tot2c',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 48% số thế là thắng.',
    sai: [
      [0, 'h2h8 e6e7', 'h2e2', 'Pháo không về lộ giữa thì Tốt giữa tiến một bước là hết cờ.'],
      [4, 'h2e2 e6d6 d7e7 c8d8 e2e6 d6e6 e7d7 d8c8', 'e2e5', 'Pháo áp sát Tốt nên bị ăn. Mất Pháo là thua.'],
      [8, 'h2e2 e6d6 d7e7 c8d8 e2e5 d6e6 e7d7 d8c8 e5d5 e6e7', 'e5e2', 'Pháo rời lộ giữa một nước là Tốt tiến vào, hết cờ.'],
      [2, 'h2e2 c8b8 d7d8 e6e7 d8d9 e7e8 e2e3 b8b9 e3e4 b9c9', 'e2e5', 'Tướng lùi là mở đường cho Tốt giữa vào cung, không cản được nữa.'],
    ],
  },
  tt1: {
    tom: 'Đỏ thắng vì hai Tốt còn cao và Mã đang kẹt trong cung.',
    y: 'Hai Tốt còn cao, chưa vào cung, thì Đỏ đi trước thắng khoảng ba phần tư số thế, kể cả khi Mã đã ra ngoài. Một Tốt xuống sớm tới hàng hai là phần lớn thành hòa.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 31% số thế là thắng.',
    hinh: [
      { ten: 'Hai Tốt đều xuống thấp', f: '9/2P3P2/4k4/9/9/9/4n4/9/9/3K5', y: 'Hai Tốt ở hàng hai không đi lên được nữa. Tướng Đen ở hàng ba nằm ngoài tầm với, Mã đứng ngoài canh.',
        buoc: ['Nhử hai Tốt xuống hàng hai.', 'Tướng lên hàng ba của cung, Mã ra ngoài.', 'Tướng qua lại ở hàng ba. Tốt vào gần thì Mã quay về bắt.'],
        bien: ['d0e0 e7d7 g8f8 d7e7 c8d8 e7d7 d8e8 d7e7', 'c8d8 e7f7 d8e8 f7e7 e8f8 e7f7 f8f9 f7e7', 'g8f8 e7f7 f8e8 f7e7 c8d8 e7f7 d8d9 f7e7'] },
    ],
    sai: [
      [0, 'd6e6 e8f6 e0f0 f6e4 f0f1 e9d9 f1e1 d9d8 e6e7 d8d9', 'd6d7', 'Mã đang nhắm cả hai Tốt. Tốt này đi ngang thì Mã ăn Tốt kia.'],
      [2, 'd6d7 e9f9 d7c7 e8c7 f6f7 c7e6 f7e7 e6d4 e7e8 d4e6 e0e1 e6d4', 'f6f7', 'Tốt đi vào đúng chân Mã, mất Tốt.'],
      [4, 'd6d7 e9f9 f6f7 e8g9 f7f8 f9f8 d7e7 g9h7 e7e8 f8f7 e0e1 h7g5 e1e2 g5h7', 'd7e7', 'Tốt tiến sát Tướng khi chưa có ai đỡ, Tướng ăn mất.'],
    ],
  },
  ma1f: {
    tom: 'Hòa, miễn là Tốt còn sống và luôn giữ chân được Mã.',
    y: 'Mã phải canh Tốt nên không rảnh để bắt Tướng. Đen thua khi để mất Tốt: lúc đó chỉ còn Tướng trơ trước Mã.',
    doi: 'ma1a',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 16% số thế là thắng.',
    sai: [
      [3, 'b5d4 a0b0 d4c2 d9d8 c2b0 d8d9 b0a2 d9d8 a2b4 d8d9 b4c6', 'b0c0', 'Mã đang bắt Tốt mà Đen lại đi Tướng. Mất Tốt là thua.'],
      [11, 'e1e0 a0b0 b5d6 b0c0 d6b7 c0b0 b7a5 b0c0 a5b3 d9d8 b3d2 d8d7 d2c0 d7d8 c0b2 d8d9 b2a4 d9d8 a4c5 d8d9 c5b7', 'c0b0', 'Tốt đứng yên một nhịp là Mã kịp vòng về bắt Tốt.'],
      [11, 'e1f1 d9e9 b5d6 a0b0 f1f2 b0c0 f2f1 c0b0 d6e4 b0c0 e4d2 e9e8 d2c0 e8e9 c0b2 e9e8 b2c4 e8e7 c4d6 e7d7 d6b7 d7e7 b7c9', 'c0d0', 'Phải đi Tốt ngay. Đi Tướng thì Mã về kịp, Tốt hết chỗ chạy.'],
    ],
  },
  matot1: {
    tom: 'Đỏ thắng vì Tốt còn cao và có Mã đỡ.',
    y: 'Tốt chưa xuống tới hàng ba của cung thì Đỏ đi trước luôn thắng. Tốt càng thấp càng dễ hòa: đã xuống đáy thì một nửa số thế là hòa. Mất Tốt cũng là hòa.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 88% số thế là thắng.',
    hinh: [
      { ten: 'Tốt đã xuống đáy', f: '2P1k4/4a4/3ab4/9/6N2/9/9/9/9/4K4', y: 'Tốt ở đáy không phối hợp được với Mã nữa. Một mình Mã không phá nổi hai Sĩ một Tượng đang đỡ nhau.',
        buoc: ['Nhử Tốt xuống đáy, hoặc đổi được Tốt càng tốt.', 'Hai Sĩ và Tượng đỡ nhau quanh Tướng.', 'Mã ăn con nào thì con khác ăn lại. Rảnh thì Tướng né một ô hoặc Tượng bay đi bay về.'],
        bien: ['g5f7 e8f7 c9b9 d7e8 b9a9 e9d9 a9b9 d9e9', 'c9d9 e9d9 g5e6 d9e9 e6c7 e9f9 c7b9 f9e9', 'c9b9 e7g5 b9c9 g5e7 c9b9 e9f9 b9a9 f9e9'] },
    ],
    sai: [
      [0, 'd6d7 e8d7 e5d7 e9f9 d7b8 d9e8 b8c6 e7g9 c6d8 g9e7', 'd6e6', 'Tốt vào miệng Sĩ khi chưa có ai đỡ.'],
      [6, 'd6e6 e7g9 e5g6 e8d7 g6f8 d7e8 e6e7 e9f9 e0f0 f9e9 f0f1 e9f9 f1f2 f9e9 f2e2 e9f9', 'f8h7', 'Tốt tiến sớm một nước. Mã chưa vào kịp nên Đen đổi được thế và giữ hòa.'],
      [12, 'd6e6 e7g9 e5g6 e8d7 g6f8 d7e8 f8h7 g9i7 e6e7 e8f7 h7f6 f7e8 e0d0 i7g9 f6g8 e9f9 e7e8 d9e8 d0d1 f9f8 g8f6 f8f7', 'f6g8', 'Đi nước chờ ở đây là chậm, Đen kịp dựng lại hàng phòng thủ.'],
    ],
  },
  matot2: {
    tom: 'Đỏ thắng vì Tốt còn cao và có Mã đỡ.',
    y: 'Tốt chưa xuống tới hàng ba của cung thì Đỏ đi trước luôn thắng. Tốt càng thấp càng dễ hòa: đã xuống đáy thì một nửa số thế là hòa. Mất Tốt cũng là hòa.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 88% số thế là thắng.',
    hinh: [
      { ten: 'Tốt đã xuống đáy', f: '2P1k4/4a4/3ab4/9/6N2/9/9/9/9/4K4', y: 'Tốt ở đáy không phối hợp được với Mã nữa. Một mình Mã không phá nổi hai Sĩ một Tượng đang đỡ nhau.',
        buoc: ['Nhử Tốt xuống đáy, hoặc đổi được Tốt càng tốt.', 'Hai Sĩ và Tượng đỡ nhau quanh Tướng.', 'Mã ăn con nào thì con khác ăn lại. Rảnh thì Tướng né một ô hoặc Tượng bay đi bay về.'],
        bien: ['g5f7 e8f7 c9b9 d7e8 b9a9 e9d9 a9b9 d9e9', 'c9d9 e9d9 g5e6 d9e9 e6c7 e9f9 c7b9 f9e9', 'c9b9 e7g5 b9c9 g5e7 c9b9 e9f9 b9a9 f9e9'] },
    ],
    sai: [
      [2, 'h5g7 e7c5 g7e8 d7e8 d5c5 e9d9 c5c6 d9d8 c6c7 d8d9 c7c8 e8f9', 'd5c5', 'Mã ăn Sĩ giữa nhưng bị ăn lại. Mất Mã thì một Tốt không thắng nổi.'],
      [12, 'h5g7 e7c5 d5c5 e9d9 c5c6 e8f7 c6c7 d7e8 c7c8 e8f9 g7f9 f7e8 c8b8 e8f9 b8c8 f9e8 c8c9 d9d8 c9b9 d8d7 b9c9 d7d8', 'c8d8', 'Sĩ đang bắt Mã, hoặc Tướng vừa thoát ra. Tốt đi lùi ra ngoài là mất nhịp.'],
    ],
  },
  mt3: {
    tom: 'Đỏ thắng khi Tốt chưa xuống đáy.',
    y: 'Tốt chưa xuống đáy thì Đỏ đi trước thắng hơn chín phần mười số thế. Hòa khi Mã Đen ăn được Tốt, hoặc khi Tốt xuống đáy.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 84% số thế là thắng.',
    hinh: [
      { ten: 'Tốt đã xuống đáy', f: '3P5/4k4/9/9/6N2/9/9/n8/9/3K5', y: 'Tốt đáy không giúp được gì cho Mã. Mã Đỏ một mình không thắng nổi Mã Đen.',
        buoc: ['Nhử Tốt xuống đáy, hoặc lấy Mã đuổi bắt Tốt.', 'Tướng ở hàng hai hoặc hàng ba, tránh xa Tốt đáy.', 'Mã Đen đi lại bên ngoài. Mã Đỏ tới gần Tướng thì Tướng né.'],
        bien: ['g5e6 e8e7 e6c7 e7f7 c7d5 a2c1 d5f4 c1b3 f4e6 f7e7 d0d1', 'g5e4 e8e7 d9e9 e7e8 e9f9 e8e7 e4d6 e7d7 f9e9 a2b4 e9d9', 'g5h7 e8e7 h7g9 a2b4 d9e9 b4c6 e9d9 c6d4 d0d1 d4c6 d9e9'] },
    ],
    sai: [
      [0, 'e0d0 e8d6 d0d1 e9e8 g5e6 e8e9 e6g7 d6c4 g7f5 c4b2', 'g5f7', 'Mã Đen đang nhắm Tốt mà Đỏ lại đi Tướng. Mất Tốt là hòa.'],
      [2, 'g5f7 e9f9 f7e9 e8d6 e9d7 d6c4 e0e1 c4d2 d7f6 d2c4 f6g4 f9f8', 'f7h8', 'Mã nhảy xuống đáy sát Tướng, bị Tướng ăn mất.'],
      [6, 'g5f7 e9f9 f7h8 f9f8 d6e6 e8c7 e0e1 c7e6 h8g6 f8f9 g6h8 f9f8 h8i6 e6d4 i6g7 f8f7', 'e6e7', 'Vẫn phải lo cho Tốt trước. Đi nước chờ là mất Tốt.'],
    ],
  },
  ma2a: {
    tom: 'Đỏ thắng nếu giữ được cả hai Mã.',
    y: 'Hai Mã thắng được Sĩ Tượng toàn nhưng phải kiên nhẫn. Đổi một Mã lấy một Sĩ hay một Tượng, hoặc để mất không một Mã, thì thường thành hòa.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 99,3% số thế là thắng.',
    hinh: [
      { ten: 'Đỏ chỉ còn một Mã', f: '2bak4/4a4/4b4/9/9/4N4/9/9/9/4K4', y: 'Một Mã không đủ quân để phá Sĩ Tượng toàn: bắt con nào cũng có con khác đỡ.',
        buoc: ['Đổi lấy một Mã, mất một Sĩ hay một Tượng cũng đáng.', 'Sĩ giữa, Tượng giữa, Sĩ và Tượng còn lại ở đáy.', 'Mã tới gần thì Tướng né một ô, Tượng bay ra bay về để đổi nước.'],
        bien: ['e4d6 e9f9 d6c8 f9f8 c8d6 c9a7 e0e1 e8f9 e1e2 d9e8 e2e1', 'e4f6 e9f9 f6g8 f9f8 g8f6 f8f7 f6h7 c9a7 h7f6 e8f9 f6h7', 'e0f0 e8d7 e4d6 e9e8 f0e0 e8f8 e0e1 c9a7 e1e2 d9e8 e2e1'] },
    ],
    sai: [
      [0, 'f5e7 c9e7 d5e7 e9f9 e7g6 e8d7 g6h8 f9f8 h8g6 f8f7', 'd5b6', 'Ăn Tượng giữa quá sớm, Tượng đáy ăn lại Mã. Một Mã còn lại không đủ.'],
      [4, 'd5b6 e8f7 b6d7 e9f9 d7e9 f9e9 f5g7 f7e8', 'f5g7', 'Mã nhảy vào sát Tướng mà chưa có ai đỡ.'],
      [10, 'd5b6 e8f7 b6d7 e9f9 f5g7 f9f8 g7i6 f8e8 d7c9 e8f8 e1d1 e7c9 i6h8 f8e8 h8f7 e8f8 f7d8 c9a7 d8c6 a7c9', 'c9d7', 'Một Mã đang bị bắt mà Đỏ lại đi Tướng.'],
    ],
  },
  phaotot1: {
    tom: 'Đỏ thắng nếu giữ được Tốt ở trên cao.',
    y: 'Tốt là quân quyết định: nó ép Tướng và làm ngòi cho Pháo. Tốt chưa vào tới hàng hai thì gần như thế nào Đỏ đi trước cũng thắng. Tốt xuống đáy thì hơn tám phần mười số thế là hòa. Mất Tốt hoặc mất Pháo cũng là hòa.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 84% số thế là thắng.',
    hinh: [
      { ten: 'Đỏ đã mất Tốt', f: '4k4/4a4/3ab4/9/9/9/9/9/4A4/2C1K4', y: 'Một Pháo một Sĩ không phá được hai Sĩ một Tượng: Pháo ăn con nào cũng bị ăn lại.',
        buoc: ['Bắt hoặc đổi lấy Tốt.', 'Sĩ giữa có Sĩ cao và Tượng đứng cạnh, Tướng đứng ngay sau.', 'Pháo ngắm lộ nào thì Tướng né sang lộ bên, Tượng bay ra bay về để đổi nước.'],
        bien: ['c0c7 e7c9 e1d2 e9d9 c7c6 d9e9 c6d6 c9e7', 'e0f0 e7c9 c0e0 c9a7 f0f1 a7c9 f1f2 c9a7 e1d2 e9d9 e0e7', 'c0d0 e9f9 d0d6 f9e9 d6e6 e9f9 e6f6 f9e9'] },
      { ten: 'Tốt đã xuống đáy', f: '2P1k4/4a4/3ab4/9/9/9/9/9/4A4/4K2C1', y: 'Tốt ở đáy chỉ đi ngang, không ép được Tướng nữa. Pháo đánh một mình nên không phá được Sĩ Tượng.',
        buoc: ['Nhử Tốt xuống đáy.', 'Hai Sĩ và Tượng đỡ nhau, Tướng tránh xa Tốt đáy.', 'Pháo ngắm lộ nào thì Tướng né sang lộ bên, Tượng bay ra bay về để đổi nước.'],
        bien: ['h0h9 e9f9 h9i9 f9e9 e0f0 e8d9 c9b9 d9e8', 'c9b9 e9f9 h0h9 f9e9 b9c9 e9f9 h9i9 f9e9', 'c9d9 e9d9 h0h9 d9e9 h9i9 e9f9 i9h9 f9e9'] },
    ],
    sai: [
      [2, 'e1e7 e8d7 e7e8 e9e8 e5e6 e8e9 e6e7 d9e8 e7d7 e9d9 d7e7 e8f9', 'e5f5', 'Pháo vào sát Tướng mà không ai đỡ, Tướng ăn mất.'],
      [6, 'e1e7 e8d7 e5f5 e9f9 f5f6 d9e8 e7f7 e8f7 f6f7 d7e8 f7e7 e8d9 e7f7 d9e8 f7g7 f9f8', 'e7e1', 'Pháo dừng đúng ô Sĩ đang canh. Mất Pháo, còn một Tốt là hòa.'],
      [8, 'e1e7 e8d7 e5f5 e9f9 f5f6 d9e8 e7e1 e8f7 e1e8 f7e8 e0f0 f9f8 d0e1 f8f9 e1d2 f9f8 f0f1 f8f9', 'e1f1', 'Pháo ăn một Sĩ nhưng Sĩ kia ăn lại. Còn một Tốt gặp một Sĩ một Tượng là hòa.'],
    ],
  },
  phao2a: {
    tom: 'Đỏ luôn thắng nếu giữ đủ hai Pháo.',
    tat: 'Hai Pháo gặp hai Sĩ mà Đỏ đi trước thì gần như cách xếp nào cũng thắng. Thành hòa khi Đỏ mất một Pháo.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 99,9% số thế là thắng.',
    hinh: [
      { ten: 'Đỏ chỉ còn một Pháo', f: '4k4/4a4/3a5/9/9/9/9/9/1C7/4K4', y: 'Một Pháo không có ngòi riêng. Hai Sĩ nối nhau, Tướng né sang bên là hết bị chiếu.',
        buoc: ['Bắt lấy một Pháo khi nó vào gần cung.', 'Hai Sĩ nối nhau ở tâm cung, Tướng đứng sát.', 'Pháo ngắm lộ nào thì Tướng né sang lộ khác, hai Sĩ đứng yên.'],
        bien: ['b1d1 e9f9 d1f1 f9e9 f1f8 e9d9 f8f6 d9e9', 'b1b9 e9d9 b9b6 d9e9 b6d6 e9f9 d6f6 f9e9', 'b1b8 e9d9 b8b6 d9e9 b6d6 e9f9 d6f6 f9e9'] },
    ],
    sai: [
      [6, 'f2e2 d8d9 g1d1 d9e9 f0f3 e9d9 d1d7 e8d7 f3d3 d7e8 d3d6 d9e9', 'f3e3', 'Pháo vào đúng ô Sĩ đang canh, mất một Pháo.'],
      [4, 'f2e2 d8d9 g1d1 d9e9 d1d9 e9d9 f0d0 d9e9', 'f0f3', 'Pháo xuống đáy sát Tướng nên bị ăn.'],
    ],
  },
  phao2b: {
    tom: 'Hòa, miễn là hai Tượng nối nhau và Tướng né đúng lộ.',
    y: 'Đỏ không có Sĩ nên hai Pháo phải làm ngòi cho nhau. Đen thua khi Tướng đứng vào lộ hai Pháo cùng nhắm, hoặc hai Tượng rời nhau.',
    doi: 'phao2a',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 26% số thế là thắng.',
    sai: [
      [1, 'e0f0 f8f7 d1f1', 'c9a7', 'Tướng ở lại đúng lộ hai Pháo cùng nhắm: hết cờ ngay.'],
      [3, 'd1d6 f8f9 d6f6 e7g9 e0f0', 'f9e9', 'Tượng giữa bỏ đi, hai Pháo chồng nhau trên một lộ chiếu hết.'],
      [11, 'e0f0 c9a7 d1f1 f8e8 f0e0 a7c5 e2f2 e7g9 f1e1 e8d8 f2e2 d8d7 e1d1 g9e7 e0d0', 'c5e7', 'Tướng lên cao là hết chỗ né, hai Pháo dồn sang cùng lộ.'],
      [1, 'd1c1 e7c5 c1c9 c5a7 c9c8 f8f9 c8c6 a7c9 c6f6 c9e7 e0e7 f9e9 e7e8 e9d9 e8c8 d9d8 f6b6 d8d9 b6b8', 'f8f9', 'Tượng giữa bỏ vị trí, hai Pháo thay nhau ép Tướng tới hết cờ.'],
    ],
  },
  phao2c: {
    tom: 'Đỏ thắng nếu giữ được cả hai Pháo.',
    y: 'Hai Pháo một Sĩ thắng được Sĩ Tượng toàn nhưng rất lâu. Mất một Pháo là hòa ngay, kể cả khi đổi được một Sĩ hay một Tượng.',
    hinh: [
      { ten: 'Đỏ chỉ còn một Pháo', f: '2bak4/4a4/4b4/9/9/9/9/9/4A4/2C1K4', y: 'Một Pháo một Sĩ không đủ quân: Pháo ăn con nào cũng bị ăn lại.',
        buoc: ['Đổi lấy một Pháo, mất một Sĩ hay một Tượng cũng đáng.', 'Sĩ giữa, Tượng giữa, Sĩ và Tượng còn lại ở đáy.', 'Pháo ngắm lộ nào thì Tướng né sang lộ bên, Tượng bay ra bay về để đổi nước.'],
        bien: ['e0f0 e8f7 c0e0 f7e8 e1d2 c9a7 e0e6 a7c9', 'c0c4 e9f9 c4c8 f9e9 c8b8 e9f9 e1f2 f9e9', 'e1d2 e9f9 c0c8 f9e9 c8b8 e9f9 d2e1 f9e9'] },
    ],
    sai: [
      [0, 'd1d9 e9d9 d0d1 g5i7 d1d7 i7g5 d7d0 d9e9 e1d2 e7c5 d0a0 c5a7 a0e0', 'e1f2', 'Pháo xuống đáy sát Tướng nên bị ăn.'],
      [6, 'e1f2 e9f9 d0f0 f9e9 f0e0 e9d9 e0e7 g5e7 d1f1 e7g9 f1g1 d9d8 g1f1 d8d9 f1f7 e8f7 f2e1 g9e7 e1f2', 'e0d0', 'Đổi Pháo lấy Tượng khi Tượng kia còn đỡ. Còn một Pháo là hòa.'],
      [12, 'e1f2 e9f9 d0f0 f9e9 f0e0 e9d9 e0d0 d9e9 e2d2 g5i7 d0e0 e9f9 e0e8 f7e8 d1f1 e8f7 f1f0 i7g9 f0h0 e7c5 h0h6 f9e9 h6c6 f7e8 f2e1', 'd1f1', 'Đổi Pháo lấy Sĩ cũng vậy, Sĩ kia ăn lại.'],
    ],
  },
  phaoma: {
    tom: 'Đỏ thắng nếu giữ được cả Pháo lẫn Mã.',
    y: 'Pháo Mã phối hợp thì phá được Sĩ Tượng toàn. Mất một trong hai con là hòa.',
    hinh: [
      { ten: 'Đỏ mất Mã, chỉ còn Pháo', f: '2bak4/4a4/4b4/9/9/9/9/9/4A4/2C1K4', y: 'Một Pháo một Sĩ không đủ quân: Pháo ăn con nào cũng bị ăn lại.',
        buoc: ['Đổi lấy Mã, mất một Sĩ hay một Tượng cũng đáng.', 'Sĩ giữa, Tượng giữa, Sĩ và Tượng còn lại ở đáy.', 'Pháo ngắm lộ nào thì Tướng né sang lộ bên, Tượng bay ra bay về để đổi nước.'],
        bien: ['e0f0 e8f7 c0e0 f7e8 e1d2 c9a7 e0e6 a7c9', 'c0c4 e9f9 c4c8 f9e9 c8b8 e9f9 e1f2 f9e9', 'e1d2 e9f9 c0c8 f9e9 c8b8 e9f9 d2e1 f9e9'] },
      { ten: 'Đỏ mất Pháo, chỉ còn Mã', f: '2bak4/4a4/4b4/9/9/4N4/9/9/9/4K4', y: 'Một Mã cũng không đủ quân: bắt con nào cũng có con khác đỡ.',
        buoc: ['Đổi lấy Pháo khi Pháo vào gần cung.', 'Sĩ giữa, Tượng giữa, Sĩ và Tượng còn lại ở đáy.', 'Mã tới gần thì Tướng né một ô, Tượng bay ra bay về để đổi nước.'],
        bien: ['e4d6 e9f9 d6c8 f9f8 c8d6 c9a7 e0e1 e8f9 e1e2 d9e8 e2e1', 'e4f6 e9f9 f6g8 f9f8 g8f6 f8f7 f6h7 c9a7 h7f6 e8f9 f6h7', 'e0f0 e8d7 e4d6 e9e8 f0e0 e8f8 e0e1 c9a7 e1e2 d9e8 e2e1'] },
    ],
    sai: [
      [0, 'c0c5 e7c5 e5f7 e9f9 f7h8 f9f8 h8g6 f8f7 e1f2 e8d7 e0e1 d7e8 e1d1', 'c0c3', 'Pháo dừng đúng ô Tượng ăn được. Còn một Mã là hòa.'],
      [4, 'c0c3 e9f9 c3f3 f9e9 e5d7 e8d7 f3c3 d9e8 c3c5 e7g9 c5e5 e9f9 e5e7 g9i7 e1d2 c9e7 e0d0', 'f3e3', 'Mã chiếu vào đúng ô Sĩ đang canh. Mất Mã, một mình Pháo không thắng được.'],
      [6, 'c0c3 e9f9 c3f3 f9e9 f3e3 e7c5 e5f7 e8f7 e1d2 e9e8 e3e1 c5a7 e0f0 e8e9 e1e6 a7c5 f0e0 e9f9 e6f6', 'e0f0', 'Chiếu bên này cũng vậy, Sĩ giữa ăn được cả hai phía.'],
    ],
  },
  xe1h: {
    tom: 'Đỏ thắng vì Tượng Đen còn ở biên, chưa kịp về giữa.',
    y: 'Đen đủ bốn quân nhưng đứng chưa đúng hình. Chỉ cần Tượng về được giữa và có Tượng đáy đỡ là hòa, nên Đỏ không được chậm nước nào.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 82% số thế là thắng.',
    hinh: [
      { ten: 'Đen còn đủ hai Sĩ hai Tượng', f: '2bak4/4a4/4b4/9/9/9/9/7R1/9/4K4', y: 'Sĩ ở giữa, Tượng ở giữa, quân nào cũng có quân khác đỡ. Xe ăn con nào cũng bị ăn lại.',
        buoc: ['Giữ cho đủ hai Sĩ hai Tượng, đừng đổi lẻ.', 'Một Sĩ, một Tượng ở giữa cung; Sĩ và Tượng còn lại ở đáy.', 'Tượng đáy bay ra rồi bay về để đổi nước. Xe chiếu thì Sĩ che hoặc Tướng né.'],
        bien: ['h2c2 c9a7 c2c7 a7c9 e0e1 e9f9 e1e2 f9e9', 'h2h7 e9f9 h7h9 f9f8 h9g9 c9a7 g9g6 f8f9 g6g7 a7c9 e0e1', 'h2h9 e8f9 e0f0 d9e8 h9i9 c9a7 i9i7 a7c9 i7g7 e7c5 g7g5'] },
    ],
    sai: [
      [0, 'c8c6 c9e7 c6c7 a7c9', 'c8c7', 'Xe lui quá một ô. Tượng đáy bay về giữa, Tượng biên về đáy đỡ, thành hình hòa.', '', 1],
      [0, 'c8b8 c9e7 b8b7 a7c9', 'c8c7', 'Xe bỏ lộ của Tượng đáy. Tượng bay về giữa ngay.', '', 1],
      [4, 'c8c7 e9f9 c7g7 c9e7 g7g6 a7c9 g6f6 f9e9', 'g7e7', 'Phải ăn Tượng giữa ngay lúc chưa ai đỡ. Chậm một nước là Tượng biên về đáy đỡ kịp.', '', 1],
    ],
  },
  xe1i: {
    tom: 'Đỏ gần như luôn thắng, chỉ cần coi chừng Mã bắt Xe.',
    tat: 'Một Xe gặp Mã hai Sĩ mà Đỏ đi trước thì cứ 1.000 thế thắng được 995. Mấy thế còn lại là Mã Đen vừa chiếu vừa bắt được Xe. Muốn hòa, Mã phải nối được với hai Tượng như hình dưới đây.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 99,5% số thế là thắng.',
    hinh: [
      { ten: 'Mã nối với hai Tượng', f: '4k4/9/4n3b/9/6b2/9/4R4/9/9/5K3', y: 'Mã và hai Tượng đỡ lẫn nhau thành một chuỗi, Xe không bắt được con nào.',
        buoc: ['Đưa Mã về đứng giữa, sát hai Tượng.', 'Tượng này đỡ Tượng kia, Tượng đỡ Mã, hai Tượng ở cùng một cánh.', 'Ba quân đứng yên, chỉ lấy Tướng lên xuống đổi nước.'],
        bien: ['e3e5 e9e8 e5c5 e8e9 c5c9 e9e8 c9f9 e8d8 f9f8 d8d9 f8f6', 'e3e6 e9e8 e6e5 e8e9 f0f1 e9e8 e5c5 e8e9', 'e3e4 e9e8 e4e5 e8e9 e5e6 e9e8 e6e4 e8e9'] },
    ],
    sai: [
      [0, 'e5e6 f8e6', 'e5b5', 'Xe vào đúng chân Mã, bị ăn mất.'],
      [8, 'e5b5 e9d9 b5h5 d9d8 h5d5 e8d7 d5f5 f8g6 f5e5 g6e5', 'f5f6', 'Mã Đen đang đứng ngoài canh ô này. Xe phải tránh mọi ô Mã nhảy tới.'],
    ],
  },
  xe1j: {
    tom: 'Đỏ thắng vì Pháo Đen chưa kịp về che Tướng.',
    y: 'Pháo về được đúng chỗ, đứng che ngay trước Tướng, thì hòa. Ở đây Pháo còn kẹt ở đáy nên Đỏ phải khóa nó ngay.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 78% số thế là thắng.',
    hinh: [
      { ten: 'Pháo che trước Tướng', f: '3a1k3/4a4/5c3/9/9/7R1/9/9/9/4K4', y: 'Pháo đứng che lộ của Tướng, Sĩ giữa che ngang. Xe chiếu dưới đáy thì Tướng lên, chiếu hàng hai thì Tướng xuống.',
        buoc: ['Tướng ra lộ sườn, hai Sĩ nối nhau ở phía kia.', 'Pháo về đứng trước Tướng, cách một ô.', 'Xe chiếu thì Tướng lên xuống, Pháo đứng yên.'],
        bien: ['h4h9 f9f8 h9h8 f8f9 h8h9 f9f8 h9h8 f8f9', 'h4f4 f9f8 f4f0 f8f9 f0f1 f9f8 f1f2 f8f9', 'e0f0 f9f8 h4h6 f8f9 h6g6 f9f8 g6d6 f8f9'] },
    ],
    sai: [
      [0, 'b6b8 e9f9 b8b6 g9g7 b6f6 g7f7', 'b6h6', 'Xe chưa khóa được Pháo. Tướng ra sườn, Pháo về che trước Tướng là hòa.', '', 1],
      [0, 'e0f0 g9g7 b6g6 g7f7 f0e0 e9f9', 'b6h6', 'Đi Tướng là mất một nhịp, Pháo kịp thoát ra.', '', 1],
      [2, 'b6h6 e9f9 h6h8 g9g7 h8h9 f9f8 h9h8 f8f9 h8h9 f9f8 h9h8 f8f9', 'h6h9', 'Phải xuống tận đáy để bắt Pháo. Dừng ở hàng hai là Pháo thoát lên.'],
    ],
  },
  xe1k: {
    tom: 'Hòa, miễn là Pháo che được trước Tướng.',
    y: 'Đen thua khi Pháo rời chỗ che, hoặc khi Pháo đứng ngay trên đầu Tướng làm Tướng hết đường lên.',
    doi: 'xe1j',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 78% số thế là thắng.',
    sai: [
      [11, 'e0f0 f7f6 h4h9 f9f8 h9h6 f6f7 h6h9 f7f6 h9h8 f8f9 h8h6 f6f8 h6h9', 'f6f7', 'Pháo chặn mất đường lên của Tướng. Xe xuống đáy là hết cờ.'],
      [11, 'h4h9 f9f8 h9h2 f7f6 h2h0 f8f9 h0h9 f9f8 h9h8 f8f9 h8h6 f6f5 h6f6 f9e9 f6f5', 'f6f7', 'Pháo đứng xa quá, Xe vừa chiếu vừa bắt được Pháo.'],
      [3, 'h4h9 f9f8 h9h2 f7h7 h2h7 e8f7 h7h8 f8f9 h8h9 f9f8 h9d9 f7e8 d9d8 f8f9 d8e8', 'f7f6', 'Pháo sang ngang đúng lộ của Xe, mất Pháo.'],
    ],
  },
  xe1l: {
    tom: 'Hòa, miễn là hai Mã luôn đỡ nhau.',
    y: 'Đủ hai Mã mà đứng rời nhau thì Đỏ đi trước thắng tới tám phần mười số thế. Đen thua ngay khi một Mã mất người đỡ.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 81% số thế là thắng.',
    sai: [
      [3, 'e6e4 e9f9 e4f4 e7c8 f4f5', 'f9f8', 'Mã rời chỗ, Xe chiếu hết ngay.'],
      [1, 'e6e4 f5g3 e4e7 e9d9 e7d7', 'e9f9', 'Hai Mã hết đỡ nhau, Xe bắt được một con.'],
      [3, 'e6e5 e9d9 e5e6 f5e3 e6e7 d9d8 e7e3 d8d9 e3e8', 'd9d8', 'Mã ra xa quá, Xe bắt con còn lại.'],
    ],
  },
  xe1m: {
    tom: 'Hòa, miễn là một Pháo nằm sau lưng Tướng cùng lộ với Pháo kia.',
    y: 'Đây là hình giữ hòa rất hẹp: hai Pháo đứng chỗ khác thì Đỏ thắng gần hết, tới 98 trên 100 thế.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 98% số thế là thắng.',
    sai: [
      [3, 'e0d0 e6f6 i3a3 f6f7 a3a8', 'f6f5', 'Pháo đứng sát trước Tướng làm Tướng hết đường lên, Xe chiếu hết.'],
      [7, 'i3i8 f8f7 i8e8 e6f6 e8i8 f6f3 i8i9 f9f8 i9i7', 'f3f0', 'Hai Pháo kẹp Tướng ở giữa, Tướng hết chỗ né.'],
      [1, 'e0d0 e6e3 i3e3 f9d9 d0e0 d9d7 e3f3 d7f7 f3f4 f8f9 f4f7', 'e6f6', 'Pháo không về che lộ của Tướng, Xe chiếu dồn rồi bắt Pháo.'],
    ],
  },
  xe5: {
    tom: 'Đỏ thắng vì Mã chưa kịp nối với hai Tượng.',
    y: 'Mã nối được với hai Tượng thì mọi quân đều có người đỡ và Xe hết cách. Ở đây Mã đang bị Xe ghim ở lộ giữa nên Đen không kịp.',
    ti: 'Tính hết mọi cách xếp của loại quân này, Đỏ đi trước thì 91% số thế là thắng.',
    hinh: [
      { ten: 'Mã nối với hai Tượng', f: '4k4/9/4n3b/9/6b2/9/4R4/9/9/5K3', y: 'Mã và hai Tượng đỡ lẫn nhau thành một chuỗi, Xe không bắt được con nào.',
        buoc: ['Đưa Mã về đứng giữa, sát hai Tượng.', 'Tượng này đỡ Tượng kia, Tượng đỡ Mã, hai Tượng ở cùng một cánh.', 'Ba quân đứng yên, chỉ lấy Tướng lên xuống đổi nước.'],
        bien: ['e3e5 e9e8 e5c5 e8e9 c5c9 e9e8 c9f9 e8d8 f9f8 d8d9 f8f6', 'e3e6 e9e8 e6e5 e8e9 f0f1 e9e8 e5c5 e8e9', 'e3e4 e9e8 e4e5 e8e9 e5e6 e9e8 e6e4 e8e9'] },
    ],
    sai: [
      [0, 'e6e7 c9e7', 'e6c6', 'Ăn Mã lúc Tượng còn đỡ: được Mã mà mất Xe.'],
      [4, 'e6c6 c9a7 c6c7 a7c5 c7e7 g9e7', 'c7c5', 'Xe vào tâm Tượng, đúng ô Tượng đáy đang canh.'],
      [8, 'e6c6 c9a7 c6c7 a7c5 c7c5 g9i7 c5c9 e9e8 c9g9 i7g9', 'c9i9', 'Ăn Tượng lúc Tượng kia còn đỡ. Mất Xe là hòa.'],
    ],
  },
  xe1n: {
    tom: 'Đỏ đi trước và đi đúng thì thắng, sai một nước là hòa, có khi thua.',
    y: 'Ba Tốt Đen đã áp sát Tướng Đỏ. Đỏ phải đưa Tướng về giữa chặn đầu trước, rồi mới lấy Xe bắt từng Tốt. Chậm một nước là Xe phải ở lại canh nhà, hai bên hòa.',
    hinh: [
      { ten: 'Ba Tốt nối nhau sát cung Đỏ', f: '3k5/9/9/9/4R4/9/3pp4/4p4/9/4K4', y: 'Ba Tốt đứng liền nhau dọa chiếu hết, Xe phải bám theo giữ nhà nên không rảnh để thắng.',
        buoc: ['Đưa ba Tốt áp sát cung, đứng liền nhau.', 'Tốt này đỡ Tốt kia, luôn có một con dọa chiếu.', 'Xe bắt con nào thì con khác tiến vào. Tướng Đen chỉ cần tránh bị chiếu.'],
        bien: ['e5e8 e2f2 e8e5 f2e2 e5e6 d9d8 e0d0 e2d2 e6e9 e3f3 e9e5', 'e5d5 d9e9 e0f0 e2d2 d5e5 e9d9 f0e0 d2e2 e5e6 d9d8 e0d0', 'e0d0 e2d2 e5e8 e3f3 e8e4 f3e3 e4e7 d9d8 e7e5 d8d9 e5e4'] },
    ],
    sai: [
      [0, 'g4g5 f3f2 g5e5 e9d9 f0e0 f2e2 e0d0 e2d2 e5e8 e3f3 e8e5 f3e3 d0e0', 'f0e0', 'Phải đưa Tướng về giữa chặn đầu ba Tốt trước. Đi Xe thì Tốt áp sát ngay.'],
      [2, 'f0e0 d3c3 e0f0 e3d3 g4e4 e9d9 f0e0 f3e3 e4e8 c3b3 e0d0 e3f3 d0d1 b3c3 d1d0', 'g4c4', 'Tướng vừa vào giữa lại bỏ ra, ba Tốt lại được rảnh.'],
    ],
  },
  xt2: {
    tom: 'Đỏ thắng vì Xe Đỏ đang chiếm lộ giữa.',
    y: 'Xe Tốt gặp Xe thì lộ giữa quyết định tất cả. Đỏ giữ lộ giữa thì thắng. Để Xe Đen giành được lộ đó, để mất Tốt, hoặc đẩy Tốt xuống đáy là hòa.',
    hinh: [
      { ten: 'Tốt xuống đáy, Xe Đen giữ lộ giữa', f: '5P3/4k4/9/9/9/4r4/9/9/3R5/3K5', y: 'Tốt ở đáy không dồn được Tướng nữa. Xe Đen giữ lộ giữa nên Tướng Đỏ không vào giúp Xe được.',
        buoc: ['Nhử Tốt xuống đáy, rồi giành lộ giữa.', 'Xe và Tướng cùng ở lộ giữa.', 'Bị chiếu thì Tướng né một ô rồi về. Rảnh thì Xe lên xuống trên lộ giữa.'],
        bien: ['d1d8 e8e7 d8d9 e7f7 d9e9 e4e9 f9e9 f7e7 e9d9 e7e8 d9c9', 'd1d5 e8f8 f9g9 f8e8 g9f9 e8f8 d5d9 e4e1 f9e9 f8f7 e9f9', 'd1d9 e4e0 d0d1 e8f8 d9e9 e0e9 f9e9 f8e8 e9f9 e8e7 f9e9'] },
    ],
    sai: [
      [2, 'e1e9 d9d8 e9c9 d4e4 e0f0 e4f4 f0e0 f4f7 c9e9 f7d7 e9e8 d8d9 e8e5 d7d0 e0e1', 'f7f8', 'Xe rời lộ giữa. Xe Đen chiếm ngay lộ đó rồi quay ra bắt Tốt.'],
      [2, 'e1e9 d9d8 e0f0 d4f4 f0e0 f4f7 e9e8 d8d9 e8e9 d9d8 e0e1 f7d7 e9e8 d8d9 e8e9', 'f7f8', 'Tướng bước ra đúng chỗ bị chiếu. Xe Đen vừa chiếu vừa bắt Tốt.'],
    ],
  },
  xm3: {
    tom: 'Đỏ thắng, nhưng phải giữ Mã khỏi Xe Đen.',
    y: 'Xe Mã gặp Xe thì Đỏ thắng được khi Mã còn sống và Tướng Đỏ không bị dọa. Mất Mã thì chỉ còn Xe với Xe, không bên nào thắng được.',
    hinh: [
      { ten: 'Đỏ đã mất Mã', f: '4k4/9/9/9/4r4/9/9/R8/9/5K3', y: 'Xe gặp Xe, mỗi bên một quân, không ai ép được ai. Xe Đen giữ lộ giữa là chắc nhất.',
        buoc: ['Lấy Xe đuổi Mã, hoặc vừa chiếu vừa bắt Mã.', 'Xe và Tướng cùng ở lộ giữa.', 'Xe lên xuống trên lộ giữa. Bị chiếu thì Tướng lên một ô rồi về.'],
        bien: ['a2a9 e9e8 a9f9 e5e3 f9f7 e3e0 f0f1 e8e9 f7f8 e0e2 f8f9', 'a2f2 e5e0 f0f1 e0e1 f1f0 e1e0 f0f1 e0e1 f1f0 e1e4 f2f9', 'f0f1 e5f5 a2f2 f5f2 f1f2 e9e8 f2f1 e8d8 f1f0 d8d7 f0e0'] },
    ],
    sai: [
      [0, 'e4d2 d5d2 e1e9 d9d8 e9e8 d8d7 e8e9 d2d0 e0e1 d7d8 e9e8 d8d9 e8e9', 'e1e2', 'Mã nhảy vào đúng lộ của Xe Đen, mất Mã. Còn Xe với Xe là hòa.'],
      [10, 'e1e2 d5d0 e0e1 d0d1 e1e0 d1d0 e0e1 d0d1 e1e0 d1d4 e2c2 d4e4 e0f0 d9e9 c2c9 e9e8 c9f9 e4e0 f0f1 e0e4 f1f0 e4e0 f0f1', 'e2d2', 'Phải mời đổi Xe ngay. Đi chỗ khác là Xe Đen quay lại bắt Mã.'],
    ],
  },
  xephao1: {
    tom: 'Đỏ thắng vì Xe Đỏ đang giữ lộ giữa.',
    y: 'Xe Pháo gặp Xe thì bên nào giữ lộ giữa bên đó được. Đỏ giữ thì thắng, để Xe Đen giành mất là hòa.',
    hinh: [
      { ten: 'Xe Đen chiếm lộ giữa', f: '4k4/9/9/9/9/C2R5/4r4/9/9/3K5', y: 'Xe Đen giữ lộ giữa, Tướng Đen đứng ngay sau. Tướng Đỏ không vào giữa được nên Xe Đỏ không có ai đỡ để chiếu hết.',
        buoc: ['Giành lộ giữa bằng mọi giá, thường là lấy Xe chiếu để giành.', 'Xe ở lộ giữa, Tướng cũng ở lộ giữa.', 'Xe lên xuống trên lộ giữa. Bị chiếu thì Tướng lên một ô rồi về.'],
        bien: ['d4d9 e9e8 a4i4 e3e0 d0d1 e0e1 d1d0 e1e0 d0d1 e0e2 d9d8', 'a4a9 e3e0 d0d1 e0e2 a9a0 e2e0 a0a6 e0e1 d1d0 e1e0 d0d1', 'd0d1 e3e1 d1d0 e1e5 d4d9 e9e8 d9d8 e8e9 a4g4 e5e0 d0d1'] },
    ],
    sai: [
      [0, 'e4d4 f5e5 e0d0 f9e9 a3a0 e5e7 d4d9 e9e8 d9d8 e8e9 d8d9 e9e8 d9d3', 'e4e9', 'Xe bỏ lộ giữa, Xe Đen chiếm ngay. Mất lộ giữa là hết cách thắng.'],
      [6, 'e4e9 f9f8 e9e8 f8f7 a3a9 f5f1 a9a1 f1a1 e8e3 a1f1 e3e7 f7f8 e7e3 f1f0 e0e1 f0f1 e1e0 f1f0 e0e1', 'a9f9', 'Pháo về đúng hàng Xe Đen đang canh, mất Pháo.'],
    ],
  },
  hd1: {
    tom: 'Đỏ thắng vì Xe Pháo đang chồng nhau ở lộ giữa.',
    y: 'Đỏ giữ được lộ giữa thì Tướng Đen bị ghim ở lộ bên và thua. Để Xe Đen giành lộ giữa, hoặc để mất Pháo, là hòa.',
    hinh: [
      { ten: 'Xe Đen chiếm lộ giữa', f: '4k4/9/9/9/9/C2R5/4r4/9/9/3K5', y: 'Xe Đen giữ lộ giữa, Tướng Đen đứng ngay sau. Tướng Đỏ không vào giữa được nên Xe Đỏ không có ai đỡ để chiếu hết.',
        buoc: ['Giành lộ giữa bằng mọi giá, thường là lấy Xe chiếu để giành.', 'Xe ở lộ giữa, Tướng cũng ở lộ giữa.', 'Xe lên xuống trên lộ giữa. Bị chiếu thì Tướng lên một ô rồi về.'],
        bien: ['d4d9 e9e8 d9d8 e8e9 a4i4 e3f3 d8d9 e9e8 d9d8 e8e9 d8d9', 'a4a9 e3e0 d0d1 e0e1 d1d0 e1e0 d0d1 e0e1 d1d0 e1e6 a9a1', 'd0d1 e3e1 d1d0 e1e0 d0d1 e0e1 d1d0 e1e0 d0d1 e9e8 d4d8'] },
    ],
    sai: [
      [2, 'e1b1 d3d7 e0f0 d7d0 e2e0 d0e0 f0e0 d9d8 b1b0 d8d7 b0b1 d7d8 b1b0 d8d7 b0a0', 'b1b9', 'Tướng bước ra thì bị Xe Đen xuống đáy chiếu, Đỏ phải đổi Xe. Còn một mình Pháo là hòa.'],
      [2, 'e1b1 d3d7 e2e8 d7d0 e0e1 d0d1 e1e2 d1b1 e8e9 d9d8 e9e4 b1b2 e2e1 b2b1 e1e2', 'b1b9', 'Xe xuống sớm quá. Xe Đen chiếu dồn rồi bắt được Pháo.'],
      [12, 'e1b1 d3d7 b1b9 d7d0 e0e1 d0d1 e1e0 d1d0 e0e1 d9d8 e2e8 d8d9 b9b1 d0d1 e1e0 d1b1 e8e9 d9d8 e9e8 d8d7 e8e7 d7d8 e7e3 b1d1 e3e8', 'e8e9', 'Pháo quay về đúng hàng bị Xe Đen bắt.'],
    ],
  },
  xetot1: {
    tom: 'Đỏ thắng nếu giữ được Tốt.',
    y: 'Một Xe không phá nổi Mã và Sĩ Tượng toàn, phải nhờ Tốt ép vào. Mất Tốt là hòa.',
    hinh: [
      { ten: 'Đỏ đã mất Tốt', f: '2bak4/4a4/4b4/4n4/9/9/9/9/4R4/4K4', y: 'Mã, Sĩ, Tượng đỡ nhau đủ cả. Một Xe bắt con nào cũng có con khác đỡ.',
        buoc: ['Lấy Mã đuổi bắt Tốt, hoặc đổi một quân lấy Tốt.', 'Sĩ giữa, Tượng giữa, Mã đứng gần để được đỡ.', 'Xe chiếu thì Sĩ che hoặc Tướng né. Mã chỉ đi khi chỗ tới vẫn an toàn.'],
        bien: ['e1g1 e6f4 g1h1 e8f9 h1h4 f4e2 h4g4 e2c1 e0f0 c1b3 g4a4', 'e1c1 e6g5 c1e1 g5i6 e1g1 i6g5 g1h1 g5e6 h1h9 e8f9 h9h6', 'e0d0 e6c5 e1e3 c5a4 e3a3 a4c5 d0e0 c5e4 a3e3 e4c5 e3g3'] },
    ],
    sai: [
      [0, 'e1e2 e6g5 e4e5 g5f3 e0f0 f3e5 e2e5 e8f9 e5f5 d9e8 f5f6 e7c5 f6f9', 'e4e5', 'Phải đẩy Tốt ngay. Chậm một nước là Mã ra bắt được Tốt.'],
      [0, 'e0d0 e6c5 e1e3 c5e4 e3e4 e7g9 e4g4 c9e7 g4g7 e8f9 d0e0 f9e8 e0e1', 'e4e5', 'Đi Tướng cũng là chậm: Mã nhảy ra đổi được Tốt.'],
      [4, 'e4e5 e8f7 e5e6 e7g9 e6e7 g9e7 e1d1 d9e8 d1c1 e9d9 c1i1 e8f9 i1i7 f7e8 e0e1 e7g9 i7c7', 'e1g1', 'Vừa ăn được Mã lại đẩy Tốt vào miệng Tượng. Còn một Xe gặp Sĩ Tượng toàn là hòa.'],
    ],
  },
  pt1: {
    tom: 'Đỏ thắng nếu giữ được Tốt và đi thật kiên nhẫn.',
    y: 'Pháo Tốt đủ Sĩ Tượng ép dần được Sĩ Tượng toàn. Mất Tốt hoặc mất Pháo là hòa.',
    hinh: [
      { ten: 'Đỏ đã mất Tốt', f: '2bak4/4a4/4b4/9/9/9/9/4B4/4A4/2BAKC3', y: 'Một Pháo không phá được Sĩ Tượng toàn, dù nhà còn đủ Sĩ Tượng làm ngòi: Pháo ăn con nào cũng bị ăn lại.',
        buoc: ['Nhử Tốt vào tầm Sĩ Tượng rồi ăn.', 'Sĩ giữa, Tượng giữa, Sĩ và Tượng còn lại ở đáy.', 'Pháo ngắm lộ nào thì Tướng né sang lộ bên, Tượng bay ra bay về để đổi nước.'],
        bien: ['f0f6 e7c5 f6f5 c9e7 f5i5 e7g9 i5i7 e8d7 i7i6 d9e8 i6c6', 'f0h0 e7g5 h0h5 e9f9 c0a2 c9a7 e1d2 g5e7 h5h0 e8f7 h0h4', 'e1f2 e7c5 f0f1 c9e7 f1e1 e7g9 e2g4 e9f9 g4e2 g9e7 e2g0'] },
    ],
    sai: [
      [0, 'f0f7 e8f7 e5e6 e9f9 e0f0 d9e8 e6f6 e7c5 f6g6 c5e7 g6g7 c9a7 e1d2', 'f0f6', 'Pháo vào đúng ô Sĩ đang canh. Mất Pháo, còn một Tốt là hòa.'],
      [8, 'f0f6 c9a7 e0f0 e8f9 f6b6 d9e8 e5d5 e9d9 d5c5 e7c5 b6h6 c5e7 h6h9 d9d8 h9h7 e7g5 h7i7 d8d9 i7i9 d9d8 e1d2', 'e1f2', 'Tốt đi vào miệng Tượng. Mất Tốt thì một Pháo không phá nổi Sĩ Tượng toàn.'],
      [12, 'f0f6 c9a7 e0f0 e8f9 f6b6 d9e8 e5d5 e9d9 e1f2 a7c9 b6b9 c9a7 b9f9 e8f9 f0e0 f9e8 d0e1 e7c9 e2c4 d9e9 c4a2 e9f9 d5e5 c9e7 e1d0', 'f0e0', 'Pháo dừng đúng ô Sĩ đang canh, mất Pháo.'],
    ],
  },
  the1: {
    tom: 'Hai bên đi đúng thì hòa. Lạc một nước là thua.',
    y: 'Đỏ nhìn như thắng tới nơi, nhưng Đen cũng chỉ cần một nước là chiếu hết. Ngay nước đầu, Đỏ chỉ có một nước đúng, mọi nước khác đều thua.',
    sai: [
      [0, 'g0g9 e7g9 h2h9 g9i7 f7f8 f9f8 d8e8 e9e8 h0h8 f8f9 h8f8 f9f8 i4i5 e2e1', 'h2f2', 'Ham chiếu bằng Xe. Mất Xe rồi hết nước chiếu, Tốt Đen vào chiếu hết.'],
      [0, 'f7f8 f9f8 d8e8 e9e8 g0g8 f8f9 g8g9 e7g9 h2h9 g9i7 i4i5 f1e1', 'h2f2', 'Chiếu bằng Tốt trước cũng vậy: chiếu vài nước là cạn đòn.'],
    ],
  },
  the2: {
    tom: 'Hai bên đi đúng thì hòa. Lạc một nước là thua.',
    y: 'Đen đang dọa chiếu hết trong một nước, nên Đỏ phải chiếu liên tục và chiếu đúng thứ tự. Nước nào không chiếu là thua ngay.',
    sai: [
      [0, 'h5h7 d2d1', 'h5h9', 'Nước này không chiếu. Đen xuống Tốt là hết cờ.'],
      [6, 'h5h9 e7g9 h9g9 e8f9 g5f7 e9e8 i5i8 e8e7 i8e8 d9e8 e3e4 d2d1', 'f7d6', 'Chiếu nhầm Xe. Tướng Đen lên một bước là Đỏ cạn đòn, Đen chiếu hết ngược lại.'],
    ],
  },
  the3: {
    tom: 'Hai bên đi đúng thì hòa. Lạc một nước là thua.',
    y: 'Hai Tốt Đen đã kề bên Tướng Đỏ. Xe Đỏ phải giữ chặt lộ của Tướng, chỉ được lấy Tốt biên đi từ từ.',
    sai: [
      [0, 'f4f9 e8f9 i4i5 g1f1', 'i4i5', 'Bỏ Xe để chiếu một nước. Hết đòn, Tốt Đen vào chiếu hết.'],
      [4, 'i4i5 e7g9 i5h5 c5c4 h5i5 c4c3 f4f2 c3c2 f2f3 c2c1 i5h5 c1c0 h5g5 c0d0 f3f9 e8f9 g5f5 d0e0', 'h5g5', 'Tốt đi đi lại lại là chậm. Tốt Đen còn lại kịp đi xuống tiếp ứng.'],
      [12, 'i4i5 e7g9 i5h5 c5c4 h5g5 c4d4 g5f5 e8f9 f5e5 d9e8 e5f5 d4e4 f4f1 g1f1', 'f4f2', 'Xe về chắn trước Tướng nhưng Tốt Đen ăn luôn và chiếu hết.'],
    ],
  },
  the4: {
    tom: 'Hai bên đi đúng thì hòa. Lạc một nước là thua.',
    y: 'Cả hai Tướng cùng nguy hiểm. Đỏ phải vừa giữ Tốt giữa để dọa, vừa lấy Xe chặn Tốt Đen.',
    sai: [
      [0, 'e7e8 d7e8 c3c4 f1e1 e2e1 d1e1 e0e1 g4e5 c4c5 e5d3 e1e0 d3c5 e0e1 g3g2 e1e0 e9d9 e0e1 g2f2 e1e0 f2f1', 'e2h2', 'Bỏ Tốt giữa sớm là mất luôn đòn dọa. Đen rảnh tay chiếu hết.'],
      [0, 'e7d7 g4e3 d7d8 d1e1 e2e1 f1e1 e0e1 e9f9 e1e2 g3g2 e2d2 g2f2 d8e8 a6a5 c3c4 e3c4 d2d1 f2e2 e8d8 c4d6 d1d0 e2e1 d8d9 d6e8 d9c9 e8c9', 'e2h2', 'Ăn Sĩ thì Tốt rời lộ giữa, Mã và Tốt Đen cùng ập vào.'],
    ],
  },
};

// Khẩu quyết của từng thế và từng hình hòa (id.h1, id.h2): [câu để thuộc, điều phải nhớ]
const NE = 'Pháo ngắm lộ nào Tướng né lộ đó là hòa.', BAY = 'Rảnh thì Tượng bay ra bay về.', GIUA = ['Xe và Tướng cùng giữ lộ giữa là hòa.', 'Bị chiếu thì Tướng né một ô rồi về.'];
const TOAN = ['Sĩ giữa, Tượng giữa, đủ bốn quân đỡ nhau là hòa.', 'Cứ bay Tượng hoặc ra vào Tướng để đổi nước, đừng đổi lẻ quân nào.'], MOTMA = ['Đỏ còn một Mã: Sĩ giữa, Tượng giữa, đủ bốn quân là hòa.', 'Mã tới gần thì Tướng né một ô, rảnh thì Tượng bay.'];
const SI = ['Sĩ ở giữa, Tướng ra được lộ 4 hoặc lộ 6 là hòa.', 'Tốt đã vào sát trước mặt Sĩ thì lùi Sĩ trước, đừng ra Tướng.'], MATUONG = ['Tướng một bên, Tượng một bên là hòa.', 'Mã dọa Tượng thì Tượng chạy, không dọa thì Tướng lên xuống.'];
const MAXE = ['Mã đứng giữa, nối với hai Tượng cùng một cánh là hòa.', 'Ba quân đứng yên, chỉ lấy Tướng lên xuống.'], PHAOXE = ['Pháo che trước Tướng, hai Sĩ nối nhau là hòa.', 'Xe chiếu thì Tướng lên xuống một ô.'], LUT = ['Tốt xuống đáy rồi thì Tướng cứ lên xuống một ô là hòa.', 'Đừng về hàng đáy, tránh lộ Tướng Đỏ đang nhìn.'];
export const KHAU = {
  tot1a: ['Tướng chiếm giữa, Tốt ép phía bên kia, rồi đi một nước chờ.', 'Tốt đừng xuống đáy.'], 'tot1a.h1': LUT, tot1b: LUT,
  tot1c: ['Tướng đứng sau đỡ Tốt, Tốt tiến liền hai bước, Tướng vào giữa rồi Tốt ăn Sĩ.', 'Chậm một nước là hòa.'], 'tot1c.h1': SI, tot1d: SI,
  'tot1c.h2': ['Sĩ về góc đáy, Tướng lên cao bên kia là hòa.', 'Tướng và Sĩ thay nhau đi, đừng để quân nào bị dồn vào góc.'],
  tot2a: ['Tướng chiếm giữa, một Tốt ép sườn, một Tốt ở trên cao chờ bắt Sĩ.', 'Đừng để cả hai Tốt cùng xuống thấp.'],
  'tot2a.h1': ['Đỏ còn một Tốt: hai Sĩ đứng yên đỡ nhau, Tướng ra vào là hòa.'], 'tot2a.h2': ['Hai Tốt đều xuống thấp: hai Sĩ đứng yên, Tướng ra vào là hòa.'],
  tot2b: ['Kệ Tượng. Tướng giữ giữa, hai Tốt kẹp hai bên Tướng Đen rồi chiếu hết.', 'Tốt đừng xuống đáy.'], 'tot2b.h1': ['Hai Tượng đứng yên đỡ nhau, Tướng qua lại ở hàng hai là hòa.'],
  ma1a: ['Tướng chặn một bên, Mã vòng ra biên rồi khóa nốt chỗ còn lại.', 'Không cần chiếu hết, làm Tướng Đen hết nước đi là thắng.'],
  ma1b: ['Tướng ngồi giữa, Mã vào trước mặt Sĩ rồi vòng bắt Sĩ.', 'Tướng Đen lên thì Mã vòng phải, lùi thì vòng trái.'],
  ma1c: ['Tướng chiếm giữa, Mã đứng cạnh Sĩ để ghim, rồi vòng bắt Sĩ.', 'Đừng để Mã kẹt giữa hai Tướng.'],
  ma1d: ['Tướng và Tượng Đen cùng một bên: Mã chặn đường Tượng về giữa rồi bắt.', 'Để Tượng sang bên kia là hòa.'], 'ma1d.h1': MATUONG, ma1e: MATUONG,
  phao1a: ['Tướng chiếm giữa, Sĩ nằm cùng lộ với Tướng Đen, Pháo ra sau Sĩ chiếu hết.', 'Giữ Sĩ nhà làm ngòi.'],
  phao1b: ['Bắt Sĩ trước. Rồi Tướng giữ giữa, Pháo ra sau Sĩ nhà chiếu hết.', 'Giữ Sĩ nhà làm ngòi.'],
  phao1c: ['Đi nước chờ cho Đen tự động Sĩ, rồi Pháo xuống đáy lộ giữa bắt từng con.', 'Giữ Sĩ nhà làm ngòi.'],
  xe1a: ['Tướng giữ giữa, Xe chiếu dọc lộ Tướng Đen đang đứng.', 'Tướng Đen vào giữa thì Xe đi một nước chờ.'],
  xe1b: ['Đừng chiếu vội. Đi nước chờ cho Đen tự mở Sĩ, rồi xuống chiếu bắt từng con.'],
  xe1c: ['Xe ra sau lưng Tượng giữa: con này chạy thì ăn con kia.'], xe1d: ['Xe ra hàng bờ sông nhắm cả hai Tượng, chiếu một nhịp rồi ăn.'],
  xe1e: ['Bắt Sĩ trước, Tượng sau.', 'Ăn Sĩ khi có Tướng nhà giữ lộ giữa.'], xe1f: ['Bắt con Tượng lẻ trước, rồi đánh như Xe thắng hai Sĩ.'], xe1g: TOAN,
  tot3a: ['Hai Tốt kẹp Sĩ giữa, Tốt thứ ba đỡ lưng, Tướng giữ giữa.', 'Giữ đủ ba Tốt cho tới lúc đó.'], 'tot3a.h1': ['Đỏ còn hai Tốt: hai Sĩ giữ cung, hai Tượng bay ra bay về là hòa.'],
  tot2c: ['Hai Tốt đi sát nhau, Tướng vào giữa trước rồi mới đẩy Tốt.', 'Coi chừng Pháo lấy Tốt làm ngòi.'], 'tot2c.h1': ['Pháo về giữa che mặt Tướng Đỏ, Tướng Đen bám sát Tốt là hòa.'],
  tot2d: ['Pháo về giữa ngay, rồi lên xuống trên lộ giữa là hòa.', 'Chậm một nước là thua.'],
  tt1: ['Tướng giữ giữa để ghim Mã, hai Tốt kẹp hai bên Tướng Đen.', 'Đừng đẩy Tốt xuống hàng hai sớm.'], 'tt1.h1': ['Hai Tốt đều xuống thấp: Tướng qua lại ở hàng ba, Mã đứng ngoài canh là hòa.'],
  ma1f: ['Tướng một nơi, Tốt một nơi: Mã canh con này thì đi con kia là hòa.', 'Giữ Tốt thật xa Mã.'],
  matot1: ['Tốt vào giữa cắt đường, Mã bắt Tượng trước, rồi mới đánh hai Sĩ.', 'Giữ Tốt ở hàng ba của cung, đừng xuống sâu.'], 'matot1.h1': ['Tốt xuống đáy: Sĩ Tượng đứng đỡ nhau, Tướng né một ô là hòa.', BAY],
  matot2: ['Mã đuổi, Tốt đón ăn Tượng. Rồi Tốt ép vào, Mã chờ ăn Sĩ hở.', 'Tốt đừng xuống đáy.'], 'matot2.h1': ['Tốt xuống đáy: Sĩ Tượng đứng đỡ nhau, Tướng né một ô là hòa.', BAY],
  mt3: ['Tướng giữ giữa nhốt Mã Đen, Mã vào góc cung chiếu, Tốt vào kết thúc.', 'Lo giữ Tốt trước, mất Tốt là hòa.'], 'mt3.h1': ['Tốt xuống đáy: Tướng tránh xa Tốt, Mã đi lại bên ngoài là hòa.'],
  ma2a: ['Hai Mã thay nhau dọa, ăn Tượng trước, Sĩ sau.', 'Giữ cả hai Mã, đừng đổi.'], 'ma2a.h1': MOTMA,
  phaotot1: ['Pháo ăn Tượng giữa, Tốt ép Tướng, Pháo lui về nhà rồi sang lộ của Tướng Đen.', 'Giữ Tốt ở trên cao, giữ Sĩ nhà làm ngòi.'],
  'phaotot1.h1': ['Đỏ mất Tốt: ' + NE, BAY], 'phaotot1.h2': ['Tốt xuống đáy: ' + NE, 'Tướng tránh xa Tốt. ' + BAY],
  phao2a: ['Tướng chiếm giữa, hai Pháo chồng nhau trên lộ của Tướng Đen.'],
  phao2b: ['Một Tượng giữ giữa, hai Tượng nối nhau, Pháo chồng lộ nào Tướng tránh lộ đó là hòa.', 'Đừng để hai Tượng cùng ra biên.'],
  phao2c: ['Bắt Sĩ trước, Tượng sau, rồi Pháo ra sau Sĩ nhà chiếu hết.', 'Mất một Pháo là hòa.'], 'phao2c.h1': ['Đủ Sĩ Tượng: ' + NE, BAY],
  phaoma: ['Mã nhắm Tượng giữa, Pháo chờ vào lộ giữa: Sĩ động là Mã ăn Tượng.', 'Mất Pháo hay mất Mã đều là hòa.'], 'phaoma.h1': ['Đủ Sĩ Tượng: ' + NE, BAY], 'phaoma.h2': MOTMA,
  xe1h: ['Nước đầu Xe lui đúng một ô, khóa hai Tượng, rồi bắt dần.', 'Để Tượng về giữa là hòa.'], 'xe1h.h1': TOAN,
  xe1i: ['Bắt hai Sĩ trước. Mã kẹt giữa hai Tướng, bắt sau.', 'Coi chừng ô Mã nhảy tới.'],
  xe1j: ['Xe xuống đáy ghim Pháo ngay, ăn Pháo rồi đánh như Xe thắng hai Sĩ.', 'Để Pháo về che trước Tướng là hòa.'], 'xe1j.h1': PHAOXE, xe1k: PHAOXE,
  xe1l: ['Hai Mã nhìn thấy nhau là hòa.', 'Bị chiếu thì Tướng né sang bên, coi chừng chiếu rút.'],
  xe1m: ['Một Pháo sau lưng Tướng, một Pháo che lộ giữa là hòa.', 'Pháo trước lên xuống lộ giữa. Bị chiếu thì Tướng lên xuống.'],
  xe5: ['Bắt một Tượng trước. Mã kẹt giữa hai Tướng, bắt sau.', 'Để Mã nối với hai Tượng là hòa.'], 'xe5.h1': MAXE,
  xe1n: ['Tướng vào giữa chặn trước, rồi Xe ăn từng Tốt.', 'Sai một nước là hòa, có khi thua.'], 'xe1n.h1': ['Ba Tốt liền nhau áp sát cung là hòa.', 'Xe bắt con nào thì con khác tiến vào.'],
  xt2: ['Giữ chắc lộ giữa, Xe và Tốt ép Tướng Đen, rồi Tốt vào tim cung.', 'Tốt đừng xuống đáy.'], 'xt2.h1': GIUA,
  xm3: ['Mã đứng giữa, đưa Xe ra mời đổi. Đen đổi hay không cũng thua.', 'Đổi Xe xong là Mã thắng Tướng trơ.'], 'xm3.h1': GIUA,
  xephao1: ['Giữ lộ giữa, Pháo xuống đáy ra sau lưng Tướng Đen.', 'Xe Đen chiếm lộ giữa là hòa.'], 'xephao1.h1': GIUA,
  hd1: ['Pháo thay Xe giữ giữa, Xe vòng xuống đáy, rồi Pháo ra sau lưng Tướng Đen.', 'Xe Đen chiếm lộ giữa là hòa.'], 'hd1.h1': GIUA,
  xetot1: ['Tốt tiến ăn Mã ngay, rồi Tốt ép ở giữa, Xe bắt quân nào hở.', 'Mất Tốt là hòa.'], 'xetot1.h1': ['Mã, Sĩ, Tượng đỡ nhau đủ cả là hòa.', 'Xe chiếu thì Sĩ che hoặc Tướng né.'],
  pt1: ['Kéo Sĩ Tượng nhà lên làm ngòi, Tốt ép sát, Pháo vào giữa ghim lại.', 'Mất Tốt là hòa.'], 'pt1.h1': ['Đủ Sĩ Tượng: ' + NE, BAY],
  the1: ['Vừa chiếu vừa đỡ, bỏ quân đúng lúc để về thế cân là hòa.'], the2: ['Xe chiếu mở Tượng trước, Mã vào, đổi bớt quân là hòa.'],
  the3: ['Một Xe canh chặt hai Tốt là hòa.', 'Đừng tham chiếu.'], the4: ['Xe vừa bắt Tốt vừa canh Mã là hòa.'],
};
