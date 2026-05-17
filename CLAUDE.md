# TỔNG HỢP YÊU CẦU VÀ LƯU Ý ĐỒ ÁN CUỐI KỲ (FINAL PROJECT)
**Môn học:** Web Programming & Applications (503073)  
**Học kỳ:** II / 2024-2025 (Cập nhật lần cuối: 02/01/2025)  
**Giảng viên liên hệ:** maivanmanh@tdtu.edu.vn  

> [!CAUTION]
> **QUY ĐỊNH BẮT BUỘC (Nội dung tô đỏ trong đề bài gốc):**
> Sinh viên **bắt buộc phải tuân thủ tuyệt đối** các mô tả yêu cầu. Bất kỳ sự sai lệch, chỉnh sửa hoặc **thêm bớt các tính năng** nào không đúng yêu cầu đều sẽ dẫn đến việc bài nộp **bị hủy tư cách chấm điểm (Disqualified)**.
> - **Không được phép thêm các tính năng không liên quan** (việc thêm tính năng ngoài đề bài thể hiện việc sinh viên không tự làm đồ án).
> - Được phép sử dụng thư viện/framework (như Bootstrap, React cho Frontend và Laravel cho Backend), nhưng **không được phát triển thêm tính năng nào khác** ngoài các tính năng được mô tả.

---

## I. TỔNG QUAN (OVERVIEW)
Phát triển một ứng dụng quản lý ghi chú (Note Management Application) cho phép người dùng tạo và tổ chức các ghi chú cá nhân. Ghi chú có thể bao gồm nhiều định dạng nội dung: văn bản, hình ảnh và tệp đính kèm.

---

## II. MÔ TẢ CHI TIẾT CÁC TÍNH NĂNG (DETAILED DESCRIPTION)

### 2.1 Quản lý tài khoản (Account Management)
- **Đăng nhập & Điều hướng:** 
  - Người dùng phải có tài khoản và đăng nhập để sử dụng dịch vụ.
  - Nếu truy cập trang web khi chưa đăng nhập, hệ thống phải **chuyển hướng ngay lập tức** về giao diện đăng nhập.
  - Sau khi đăng nhập thành công, người dùng được chuyển hướng đến trang chủ cá nhân để xem các ghi chú của mình.
- **Đăng ký tài khoản:**
  - **Chỉ yêu cầu** các thông tin sau: Địa chỉ Email, Tên hiển thị (Display name), và Mật khẩu (nhập 2 lần để xác nhận). **Không được thêm trường thông tin hoặc thuộc tính khác.**
  - Không lưu mật khẩu dạng gốc mà phải băm (hash) bằng **bcrypt**.
  - Đăng ký thành công -> **Tự động đăng nhập** (không bắt người dùng đăng nhập lại) VÀ gửi một email chứa liên kết kích hoạt (activation link) đến email đã đăng ký.
- **Kích hoạt tài khoản:**
  - Trước khi kích hoạt, người dùng vẫn **được sử dụng toàn bộ tính năng**.
  - Điểm khác biệt duy nhất là hiển thị một **thông báo nổi bật** trên trang web cho biết tài khoản chưa được xác thực và yêu cầu kiểm tra email để hoàn tất.
  - Khi người dùng nhấp vào liên kết trong email, tài khoản được kích hoạt và thông báo này sẽ biến mất.
- **Cài đặt tùy chọn (User Preferences):**
  - Cho phép người dùng điều chỉnh: Kích thước font chữ của ghi chú, Màu sắc ghi chú, hoặc Chuyển đổi giao diện Sáng/Tối (Light/Dark themes).
- **Đặt lại mật khẩu (Password Reset):**
  - Khôi phục mật khẩu qua email.
  - Người dùng nhấp vào liên kết trong email **HOẶC** nhập mã OTP được gửi đến email để được chuyển đến màn hình nhập mật khẩu mới.
  - Sau khi đặt lại mật khẩu thành công, yêu cầu người dùng **đăng nhập lại theo cách thủ công**.

### 2.2 Quản lý ghi chú cơ bản (Simple Note Management)
- **Giao diện hiển thị:** Mặc định hiển thị dạng lưới (Grid view). Người dùng có thể linh hoạt chuyển sang dạng danh sách (List view).
- **Tạo & Chỉnh sửa ghi chú:**
  - **Chỉ cho phép** nhập trường **Tiêu đề (Title)** và **Nội dung (Content)**. **Tuyệt đối không được** thêm các trường hoặc thuộc tính khác.
  - **Bắt buộc dùng chung một giao diện** cho cả 2 thao tác Thêm mới và Chỉnh sửa (không được phát triển 2 màn hình riêng biệt).
- **Tự động lưu (Auto-save):** Nội dung ghi chú phải được **lưu tự động**, loại bỏ hoàn toàn nút "Lưu" (Save button) để đảm bảo trải nghiệm liền mạch và tránh mất dữ liệu.
- **Xóa ghi chú:** **Luôn phải hiển thị hộp thoại xác nhận** (Confirmation dialog) để người dùng đồng ý trước khi thực sự xóa.
- **Đính kèm hình ảnh:** Hỗ trợ đính kèm một hoặc nhiều hình ảnh (cách thức hiện thực tùy chọn theo thiết kế UI/UX của hệ thống).
- **Sắp xếp & Ghim ghi chú:**
  - Mặc định sắp xếp theo thời gian tạo hoặc thời gian chỉnh sửa lần cuối (ghi chú mới nhất ở trên cùng).
  - Cho phép "Ghim" (Pin) ghi chú lên đầu. Nếu có nhiều ghi chú được ghim, sắp xếp theo thứ tự thời gian ghim.
- **Tìm kiếm trực tiếp (Live Search):**
  - Tìm kiếm theo từ khóa trên cả Tiêu đề và Nội dung.
  - **Không sử dụng nút "Tìm kiếm" (Search button)**. Hệ thống tự động tìm kiếm ngay khi người dùng gõ vào ô tìm kiếm (Live search).
  - Nên áp dụng độ trễ nhỏ (ví dụ: 300ms - debounce) để tối ưu hiệu suất và phản hồi.
- **Quản lý Nhãn (Label Management):**
  - Xem danh sách tất cả các nhãn, thêm mới, đổi tên và xóa nhãn.
  - Một ghi chú có thể không có nhãn, hoặc gắn một/nhiều nhãn.
  - Lọc ghi chú theo nhãn (chỉ hiển thị các ghi chú thuộc các nhãn được chọn).
  - **Lưu ý tính nhất quán:** Xóa nhãn không làm ảnh hưởng đến các ghi chú đã gắn nhãn đó. Đổi tên nhãn thì toàn bộ ghi chú liên quan phải tự động cập nhật tên nhãn mới.

### 2.3 Quản lý ghi chú nâng cao (Advanced Note Management)
- **Khóa ghi chú bằng mật khẩu (Password-Protected Notes):**
  - Người dùng có thể đặt mật khẩu riêng cho từng ghi chú (mỗi ghi chú có một mật khẩu độc lập, không liên quan đến ghi chú khác).
  - Khi đã khóa, hiển thị hộp thoại yêu cầu nhập đúng mật khẩu trước khi Xem, Chỉnh sửa hoặc Xóa.
  - Cho phép thay đổi mật khẩu hoặc tắt hoàn toàn tính năng bảo vệ bằng mật khẩu trên ghi chú đó.
- **Chia sẻ ghi chú (Share Notes):**
  - Chia sẻ cho người khác qua địa chỉ email đã đăng ký.
  - Chủ sở hữu có thể chọn quyền: Chỉ xem (Read-only) hoặc Được phép chỉnh sửa (Edit rights).
  - Có thể chia sẻ cho một hoặc nhiều người nhận cùng lúc.
  - Chủ sở hữu có toàn quyền thu hồi hoặc chỉnh sửa quyền chia sẻ bất kỳ lúc nào.
- **Nhận ghi chú được chia sẻ (Received Notes):**
  - Người nhận có một khu vực riêng hiển thị các ghi chú được chia sẻ với họ.
  - Hiển thị rõ trạng thái: Chỉ xem hay Được chỉnh sửa, Người chia sẻ là ai, và Mốc thời gian chia sẻ.
- **Cộng tác theo thời gian thực (Real-time Collaboration):**
  - Với các ghi chú được chia sẻ quyền Chỉnh sửa, **bắt buộc áp dụng công nghệ WebSocket** để nhiều người có thể cùng chỉnh sửa đồng thời và nhìn thấy thay đổi của nhau theo thời gian thực.
- **Biểu tượng nhận diện (Icons for Special Notes):**
  - Các ghi chú đặc biệt (Được chia sẻ, Được ghim, hoặc Có mật khẩu) phải có biểu tượng (icon) nhận diện rõ ràng hiển thị ở cả chế độ Grid view và List view để người dùng nhận biết ngay lập tức mà không cần mở chi tiết ghi chú.

### 2.4 Yêu cầu bổ sung (Additional Requirements)
- **UI & UX:** Giao diện đẹp, trực quan, trải nghiệm mượt mà, tiện lợi. (Chấm theo đánh giá của giảng viên: Khá được 0.25đ, Xuất sắc được 0.5đ, Giao diện cơ bản/trung bình không được điểm).
- **Responsive Design:** Hoạt động và hiển thị tối ưu, co giãn mượt mà trên ít nhất 3 loại thiết bị: Điện thoại thông minh (Smartphones), Máy tính bảng (Tablets), và Màn hình máy tính (Desktop monitors).
- **Khả năng hoạt động ngoại tuyến (Offline Capabilities - PWA):**
  - Ứng dụng nguyên lý PWA (Progressive Web Apps) sử dụng JavaScript.
  - Tích hợp cơ sở dữ liệu cục bộ (như IndexedDB) với CSDL trực tuyến (như MySQL).
  - Cho phép xem ghi chú ngay cả khi mất mạng và tự động đồng bộ hóa dữ liệu khi có kết nối Internet trở lại.
- **Triển khai trực tuyến (Online Deployment):**
  - Triển khai website và database lên một dịch vụ trực tuyến (public platform) có tên miền truy cập được, hoạt động ổn định không lỗi trong suốt thời gian giảng viên chấm điểm (được 0.5đ).
  - **Giải pháp thay thế nếu không thể deploy public:** Sử dụng `docker-compose` theo đúng mẫu và hướng dẫn của giảng viên để giảng viên có thể chạy và chấm trên máy cá nhân.

---

## III. HƯỚNG DẪN CODE VÀ CÁCH THỨC HIỆN THỰC TỐI ƯU

> [!TIP]
> **Gợi ý phân biệt cách làm Cơ bản (Subpar) vs Tối ưu (Better) để đạt điểm cao:**
> - **Chia sẻ ghi chú:** Thay vì chỉ nhập email và tự hiện (Subpar), hãy kiểm tra xác thực email đó có tồn tại trong hệ thống hay không, gửi email thông báo cho người nhận, và hiển thị thông báo nổi bật trong tài khoản người nhận ở lần đăng nhập tiếp theo (Better).
> - **Ghi chú có mật khẩu:** Thay vì chỉ nhập mật khẩu 1 lần hay bấm menu để tắt (Subpar), hãy yêu cầu nhập mật khẩu 2 lần khi tạo/cập nhật để đảm bảo không gõ nhầm. Khi đổi mật khẩu cần nhập mật khẩu cũ + mật khẩu mới 2 lần. Khi tắt bảo vệ cần nhập lại mật khẩu hiện tại để xác nhận (Better).
> - **Chi tiết chia sẻ:** Chủ sở hữu khi bấm vào ghi chú đã chia sẻ có thể xem danh sách chi tiết toàn bộ người nhận (email + quyền hạn) và có thể trực tiếp chỉnh sửa/thu hồi quyền từ giao diện này (Better).

> [!IMPORTANT]
> **Quy định về Coding Guideline (Đặc biệt khi chạy Local/Không dùng Docker):**
> 1. **Tuyệt đối sử dụng đường dẫn tương đối (Relative URLs):** Không hardcode port hay hostname cố định. Ví dụ: Dùng `<img src="images/phone.jpg">` thay vì `<img src="http://localhost:8080/images/phone.jpg">`.
> 2. **Không đặt project trong thư mục con:** Đảm bảo ứng dụng chạy trực tiếp ở root (ví dụ: `http://localhost:8080/` thay vì `http://localhost:8080/final_project`). Nếu dùng XAMPP, đặt file trực tiếp trong thư mục `htdocs` thay vì các thư mục con trong `htdocs`.
> 3. **Readme.txt chi tiết:** Nếu không deploy online hoặc không dùng Docker Compose, phải có file `readme.txt` hướng dẫn cực kỳ chi tiết cách cài đặt và chạy dự án để giảng viên có thể tái hiện.

---

## IV. BẢNG TIÊU CHÍ ĐÁNH GIÁ (RUBRIC - 28 TIÊU CHÍ)

Đồ án được đánh giá dựa trên 28 tiêu chí với tổng điểm 10. Các mức độ hoàn thành: Level 1 (0đ - Không làm/Sai hoàn toàn), Level 2 (25-75% điểm - Có làm nhưng lỗi/chưa hoàn thiện), Level 3 (Điểm tối đa - Hoạt động chính xác, không lỗi).

| ID | Tiêu chí đánh giá (Criteria) | Điểm tối đa |
| :--- | :--- | :---: |
| **I** | **Quản lý tài khoản (Account Management)** | **2.0** |
| 1 | Đăng ký người dùng (User registration) | 0.25 |
| 2 | Kích hoạt tài khoản (Account activation) | 0.25 |
| 3 | Đăng nhập và Đăng xuất (User login and logout) | 0.25 |
| 4 | Đặt lại mật khẩu (Password reset) | 0.25 |
| 5 | Xem hồ sơ và ảnh đại diện (View profile and avatar) | 0.25 |
| 6 | Chỉnh sửa hồ sơ và ảnh đại diện (Edit profile and avatar) | 0.25 |
| 7 | Thay đổi mật khẩu (Change password) | 0.25 |
| 8 | Cài đặt tùy chọn người dùng (User preferences) | 0.25 |
| **II** | **Quản lý ghi chú cơ bản (Simple Note Management)** | **3.0** *(Gốc ghi 4.0)* |
| 9 | Hiển thị ghi chú dạng danh sách (Display notes in listview) | 0.25 |
| 10 | Hiển thị ghi chú dạng lưới (Display notes in gridview) | 0.25 |
| 11 | Tạo ghi chú (Create notes) | 0.25 |
| 12 | Cập nhật ghi chú (Update notes) | 0.25 |
| 13 | Xóa ghi chú (Delete notes) | 0.25 |
| 14 | Tự động lưu ghi chú (Auto-save notes) | 0.25 |
| 15 | Đính kèm hình ảnh vào ghi chú (Attach images to notes) | 0.25 |
| 16 | Ghim ghi chú lên đầu (Pin notes to top) | 0.25 |
| 17 | Tìm kiếm ghi chú trực tiếp (Search notes) | 0.25 |
| 18 | Quản lý nhãn: xem, thêm, sửa, xóa (Label management) | 0.25 |
| 19 | Gắn nhãn cho ghi chú (Attach labels to notes) | 0.25 |
| 20 | Lọc ghi chú theo nhãn (Filter notes based on labels) | 0.25 |
| **III** | **Quản lý ghi chú nâng cao (Advanced Note Management)** | **2.0** |
| 21 | Bật và tắt mật khẩu cho ghi chú (Enable/disable password) | 0.5 |
| 22 | Bảo vệ bằng mật khẩu, đổi mật khẩu ghi chú | 0.5 |
| 23 | Chia sẻ và nhận ghi chú (Share and receive notes) | 0.5 |
| 24 | Cộng tác và chỉnh sửa realtime (Collaboration & realtime) | 0.5 |
| **IV** | **Các yêu cầu khác (Other Requirements)** | **2.0** |
| 25 | UI và UX (Giao diện và Trải nghiệm người dùng) | 0.5 |
| 26 | Responsive (Tương thích các kích thước màn hình) | 0.5 |
| 27 | Khả năng hoạt động Offline (Offline Capabilities - PWA) | 0.5 |
| 28 | Triển khai trực tuyến (Online deployment) | 0.5 |

*(Lưu ý: Tổng điểm các mục con từ 9-20 là 12 x 0.25 = 3.0 điểm, trong khi tiêu đề mục II trong đề gốc ghi là 4.0. Tổng toàn bộ 28 tiêu chí theo điểm chi tiết là 9.0 điểm + có thể có điểm thưởng cho các tính năng nâng cao tùy chọn).*

---

## V. YÊU CẦU NỘP BÀI VÀ CÁC TRƯỜNG HỢP TRỪ/HỦY ĐIỂM

### 5.1 Thành phần nộp bài (Output Requirements)
1. **File `Rubrik.docx`:** File danh sách 28 tính năng (giảng viên cung cấp khi nộp bài) để nhóm tự đánh giá mức độ hoàn thành. File này phải chứa URL public của ứng dụng và tài khoản/mật khẩu đăng nhập để giảng viên chấm bài.
2. **Thư mục `source`:**
   - *Nếu không dùng docker-compose:* Chứa toàn bộ mã nguồn đã được **"dọn dẹp" (cleaned)** để xóa các file rác/không cần thiết (giảm dung lượng nộp) và file database đi kèm. Đảm bảo chạy được trên máy giảng viên.
   - *Nếu dùng docker-compose:* Chứa mã nguồn các module, file `docker-compose` và hướng dẫn chạy lệnh (ví dụ: nơi chạy `npm install` và `docker-compose up`).
3. **Video Demo (`demo.mp4`):**
   - **Bắt buộc tất cả thành viên** phải xuất hiện/tham gia giới thiệu sản phẩm.
   - Giới thiệu ngắn gọn công nghệ và kiến trúc ứng dụng.
   - **Demo tuần tự từng tính năng** theo đúng thứ tự 28 tiêu chí trong Rubric. **Tính năng nào không được demo trong video sẽ bị coi là không làm** (kể cả trong file tự đánh giá có ghi là đã làm).
   - Độ phân giải tối thiểu **1080p**, âm thanh rõ ràng, dễ hiểu. Nếu file video quá nặng, tải lên YouTube và nộp kèm link.
4. **File `Readme.txt`:** Cung cấp thông tin hướng dẫn build/run project, URL + thông tin đăng nhập server, các tài khoản đã có sẵn dữ liệu để chấm. Nêu rõ các tính năng nâng cao tùy chọn (nếu có làm để lấy điểm thưởng).

### 5.2 Quy cách đóng gói & Nộp bài
- Đặt tất cả vào thư mục tên: `id1_fullname1_id2_fullname2` (Ví dụ: `503073_NguyenVanA_503074_TranThiB`).
- Nén thư mục định dạng **ZIP** với tên tương tự.
- Đại diện nhóm nộp trên hệ thống eLearning theo hướng dẫn (không chấp nhận nộp qua Email).

### 5.3 Các trường hợp BỊ 0 ĐIỂM TOÀN BÀI (Critical Failures)
- **Thiếu file quan trọng:** Không nộp source code, video demo hoặc file `Rubrik.docx`.
- **Nộp dự án không liên quan:** Lấy mã nguồn từ một trang web khác (ví dụ trang thương mại điện tử) rồi chỉ làm thêm vài tính năng ghi chú, phần lớn tính năng không liên quan.
- **Đạo văn / Chia sẻ code:** Cấm tuyệt đối việc chia sẻ code giữa các nhóm hoặc lấy code trên mạng. Các nhóm có code giống nhau (được kiểm tra bằng phần mềm chuyên dụng) hoặc code lấy trên mạng (dù chỉ một phần) sẽ **bị 0 điểm cho tất cả các thành viên**, bất kể nhóm nào cho hay nhận.
- **Bài tập lớn (Essay) và Đồ án (Final Project) hoàn toàn độc lập:** Tất cả thành viên phải tham gia cả hai. Essay do giảng viên thực hành chấm, Final Project do giảng viên lý thuyết chấm.

### 5.4 Các trường hợp TRỪ ĐIỂM (Deductions)
- **Nộp trễ (Late submission):** Trễ 1 ngày trừ **1.0 điểm** (Trễ từ 1 giây đến dưới 1 ngày đều bị tính là trễ 1 ngày).
- **Cấu hình phức tạp:** Project cấu hình phức tạp mà không có hướng dẫn cụ thể để giảng viên biên dịch và chạy -> **Trừ 2.0 điểm**.
- **Không dọn dẹp source code:** Nộp toàn bộ project mà không thực hiện "clean" để xóa file rác/không cần thiết -> **Trừ 0.5 điểm**.
- **Thiếu thông tin chấm bài:** Thiếu user/pass đăng nhập, đặt tên file sai quy định, hoặc nộp thiếu nội dung -> **Trừ 1.0 điểm**.
