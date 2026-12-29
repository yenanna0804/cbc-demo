import os, zipfile, html

ROOT = os.path.join(os.path.dirname(__file__), '../../screens/svg')
ZIPS_DIR = os.path.join(ROOT, 'zips')
os.makedirs(ZIPS_DIR, exist_ok=True)

MODULES = [
    ('4.1', 'Module 4.1 – Truy cập', [
        ('4.1.1', 'Đăng nhập', 'dang-nhap', [
            ('truy-cap/1-01-dang-nhap.svg', 'Màn hình đăng nhập mặc định'),
            ('truy-cap/1-03-dang-nhap-loi-sai-thong-tin.svg', 'Đăng nhập – biến thể báo lỗi đại diện'),
            ('truy-cap/1-08-xac-thuc-otp.svg', 'Màn hình xác thực OTP mặc định'),
            ('truy-cap/1-09-otp-loi-khong-dung.svg', 'Xác thực OTP – biến thể báo lỗi đại diện'),
        ]),
        ('4.1.2', 'Đổi mật khẩu', 'doi-mat-khau', [
            ('truy-cap/2-01-doi-mat-khau.svg', 'Hộp thoại Đổi mật khẩu mặc định'),
            ('truy-cap/2-04-doi-mat-khau-loi-yeu-cau-do-manh.svg', 'Đổi mật khẩu – biến thể báo lỗi đại diện'),
        ]),
        ('4.1.3', 'Đăng xuất', 'dang-xuat', [
            ('truy-cap/3-01-menu-tai-khoan-dang-xuat.svg', 'Menu tài khoản (chọn Đăng xuất)'),
            ('truy-cap/3-02-dang-xuat-xac-nhan-du-lieu-chua-luu.svg', 'Đăng xuất khi có dữ liệu chưa lưu – hộp xác nhận'),
        ]),
    ]),
    ('4.2', 'Module 4.2 – Quản lý bản tin', [
        ('4.2.1', 'Xem danh sách bản tin', 'xem-danh-sach-ban-tin', [
            ('danh-sach-ban-tin/1-01-man-mac-dinh.svg', 'Màn hình danh sách mặc định'),
            ('danh-sach-ban-tin/1-02-nguoi-phe-duyet-cap-nhat-cho-duyet.svg', 'Người phê duyệt – bản tin có cập nhật chờ duyệt'),
            ('danh-sach-ban-tin/2-01-dropdown-trang-thai-mo.svg', 'Dropdown Trạng thái đang mở'),
            ('danh-sach-ban-tin/2-02-dropdown-vung-phat-mo.svg', 'Dropdown Vùng phát đang mở'),
            ('danh-sach-ban-tin/2-03-vung-phat-tim-kiem.svg', 'Tìm kiếm trong dropdown Vùng phát'),
            ('danh-sach-ban-tin/2-04-dropdown-nguoi-soan-mo.svg', 'Dropdown Người soạn đang mở'),
            ('danh-sach-ban-tin/2-05-dropdown-muc-uu-tien-mo.svg', 'Dropdown Mức ưu tiên đang mở'),
            ('danh-sach-ban-tin/3-01-loi-tu-ngay-den-ngay.svg', 'Lỗi kiểm tra Từ ngày > Đến ngày'),
            ('danh-sach-ban-tin/3-02-khong-co-ket-qua.svg', 'Trạng thái không có bản tin phù hợp'),
        ]),
        ('4.2.2', 'Tạo bản tin', 'tao-ban-tin', [
            ('bien-the/0-01-man-nguyen-ban.svg', 'Toàn màn – chưa nhập dữ liệu'),
            ('bien-the/0-02-man-da-dien-du.svg', 'Toàn màn – đã điền đủ (theo mẫu, hẹn giờ)'),
            ('bien-the/0-03-man-da-dien-du-soan-tu-do.svg', 'Toàn màn – đã điền đủ (soạn tự do)'),
            ('bien-the/0-05-hoi-truoc-khi-roi.svg', 'Toàn màn – hỏi khi rời màn hình có dữ liệu chưa lưu'),
            ('bien-the/2-01-theo-mau-chua-chon.svg', 'Nội dung – theo mẫu chưa chọn'),
            ('bien-the/2-02-mau-tin-dropdown-mo.svg', 'Nội dung – dropdown Mẫu tin mở'),
            ('bien-the/2-03-mau-tin-tim-kiem.svg', 'Nội dung – tìm kiếm Mẫu tin'),
            ('bien-the/2-04-mau-tin-khong-co-ket-qua.svg', 'Nội dung – tìm mẫu không có kết quả'),
            ('bien-the/2-05-da-chon-mau.svg', 'Nội dung – đã chọn mẫu (hiện ô biến)'),
            ('bien-the/2-06-da-nhap-bien.svg', 'Nội dung – đã nhập giá trị biến'),
            ('bien-the/2-07-soan-tu-do.svg', 'Nội dung – soạn tự do'),
            ('bien-the/2-08-vuot-so-ky-tu.svg', 'Nội dung – lỗi vượt số ký tự'),
            ('bien-the/2-09-tieu-de-tu-nhap.svg', 'Nội dung – tiêu đề tự nhập'),
            ('bien-the/2-10-tieu-de-co-dinh.svg', 'Nội dung – tiêu đề cố định'),
            ('bien-the/2-11-bien-sai-dang.svg', 'Nội dung – lỗi biến sai dạng'),
            ('bien-the/2-12-tieu-de-qua-dai.svg', 'Nội dung – lỗi tiêu đề quá dài'),
            ('bien-the/3-01-chua-chon.svg', 'Vùng phát – chưa chọn'),
            ('bien-the/3-02-dropdown-mo.svg', 'Vùng phát – dropdown cây mở'),
            ('bien-the/3-03-chon-mot-phan-tinh.svg', 'Vùng phát – chọn một phần tỉnh'),
            ('bien-the/3-04-chon-ca-tinh.svg', 'Vùng phát – chọn cả tỉnh'),
            ('bien-the/3-05-tim-kiem.svg', 'Vùng phát – tìm kiếm xã/tỉnh'),
            ('bien-the/3-06-tim-khong-co-ket-qua.svg', 'Vùng phát – tìm không có kết quả'),
            ('bien-the/3-07-da-chon-ket-qua-cell.svg', 'Vùng phát – đã chọn kèm kết quả cell'),
            ('bien-the/3-08-co-xa-chua-co-cell.svg', 'Vùng phát – cảnh báo xã chưa có cell'),
            ('bien-the/3-10-loi-chua-chon.svg', 'Vùng phát – lỗi chưa chọn vùng'),
            ('bien-the/4-01-phat-ngay.svg', 'Tham số – phát ngay sau khi duyệt'),
            ('bien-the/4-02-hen-gio.svg', 'Tham số – hẹn giờ phát'),
            ('bien-the/4-03-hen-gio-da-nhap.svg', 'Tham số – đã nhập giờ hẹn'),
            ('bien-the/4-04-loi.svg', 'Tham số – lỗi giờ hẹn / chu kỳ / thời điểm hết hạn'),
            ('bien-the/4-06-chon-nhanh-het-han.svg', 'Tham số – chọn nhanh thời điểm hết hạn'),
            ('bien-the/4-05-doi-muc-uu-tien.svg', 'Tham số – đổi mức ưu tiên CMAS'),
            ('bien-the/x-01-trong.svg', 'Xem trước điện thoại – trống'),
            ('bien-the/x-02-co-noi-dung-chua-nhap-bien.svg', 'Xem trước – chưa nhập biến'),
            ('bien-the/x-03-da-nhap-bien.svg', 'Xem trước – đã nhập đủ biến'),
        ]),
        ('4.2.3', 'Lưu nháp', 'luu-nhap', [
            ('luu-nhap/1-01-loi-form-trong.svg', 'Lưu nháp – biến thể báo lỗi đại diện'),
            ('luu-nhap/2-01-thanh-cong-ban-tin-moi.svg', 'Lưu nháp thành công bản tin mới'),
            ('luu-nhap/3-01-ban-tin-da-doi-trang-thai.svg', 'Cảnh báo bản tin đã đổi trạng thái'),
        ]),
        ('4.2.4', 'Sửa bản tin', 'sua-ban-tin', [
            ('luu-nhap/2-02-sua-ban-tin-bi-tu-choi.svg', 'Màn hình sửa bản tin Bị từ chối'),
            ('luu-nhap/2-03-thanh-cong-ban-tin-bi-tu-choi.svg', 'Lưu bản tin Bị từ chối về Nháp'),
        ]),
        ('4.2.5', 'Gửi duyệt bản tin', 'gui-duyet-ban-tin', [
            ('bien-the/0-04-loi-gui-duyet.svg', 'Lỗi gửi duyệt khi thiếu thông tin (tại Tạo/Sửa)'),
            ('chi-tiet-ban-tin/2-04-gui-duyet-thieu-thong-tin.svg', 'Lỗi gửi duyệt khi thiếu thông tin (tại Chi tiết)'),
        ]),
        ('4.2.6', 'Thu hồi bản tin', 'thu-hoi-ban-tin', [
            ('thao-tac-ban-tin/1-01-thu-hoi-cho-duyet.svg', 'Hộp thoại Thu hồi bản tin Chờ duyệt'),
            ('thao-tac-ban-tin/1-03-thu-hoi-cho-phat.svg', 'Hộp thoại Thu hồi bản tin Chờ phát'),
        ]),
        ('4.2.7', 'Huỷ bản tin', 'huy-ban-tin', [
            ('thao-tac-ban-tin/2-01-huy-ban-tin-nhap.svg', 'Hộp thoại Huỷ bản tin Nháp'),
            ('thao-tac-ban-tin/2-02-huy-ban-tin-cho-phat.svg', 'Hộp thoại Huỷ bản tin Chờ phát'),
        ]),
        ('4.2.8', 'Duyệt và phát bản tin', 'duyet-va-phat-ban-tin', [
            ('thao-tac-ban-tin/3-01-duyet-va-phat-bat-otp.svg', 'Hộp thoại Duyệt và phát (bật OTP)'),
            ('thao-tac-ban-tin/3-02-duyet-va-phat-tat-otp.svg', 'Hộp thoại Duyệt và phát (tắt OTP)'),
            ('thao-tac-ban-tin/3-03-duyet-ban-tin-hen-gio.svg', 'Hộp thoại Duyệt bản tin hẹn giờ'),
        ]),
        ('4.2.9', 'Từ chối bản tin', 'tu-choi-ban-tin', [
            ('thao-tac-ban-tin/4-01-tu-choi-ban-tin.svg', 'Hộp thoại Từ chối bản tin'),
            ('thao-tac-ban-tin/4-02-tu-choi-loi-trong-ly-do.svg', 'Lỗi để trống lý do từ chối'),
        ]),
        ('4.2.10', 'Xem chi tiết bản tin', 'xem-chi-tiet-ban-tin', [
            ('chi-tiet-ban-tin/1-01-dang-phat.svg', 'Chi tiết bản tin Đang phát'),
            ('chi-tiet-ban-tin/1-02-nhap.svg', 'Chi tiết bản tin Nháp'),
            ('chi-tiet-ban-tin/1-03-cho-duyet-nguoi-duyet.svg', 'Chi tiết bản tin Chờ duyệt (Người phê duyệt)'),
            ('chi-tiet-ban-tin/1-04-bi-tu-choi.svg', 'Chi tiết bản tin Bị từ chối'),
            ('chi-tiet-ban-tin/1-05-cho-phat-hen-gio.svg', 'Chi tiết bản tin Chờ phát (hẹn giờ)'),
            ('chi-tiet-ban-tin/2-01-loc-ket-qua-cell-mo.svg', 'Dropdown lọc kết quả theo cell đang mở'),
            ('chi-tiet-ban-tin/2-02-loc-chi-cell-loi.svg', 'Lọc chỉ hiển thị các cell Lỗi'),
            ('chi-tiet-ban-tin/2-03-yeu-cau-cap-nhat-cho-duyet.svg', 'Bản tin đang có yêu cầu cập nhật chờ duyệt'),
        ]),
        ('4.2.11', 'Gửi duyệt cập nhật nội dung bản tin', 'gui-duyet-cap-nhat', [
            ('hau-phat/1-01-cap-nhat-noi-dung.svg', 'Hộp thoại Cập nhật nội dung'),
            ('hau-phat/1-02-cap-nhat-loi-chua-thay-doi.svg', 'Lỗi nội dung chưa thay đổi'),
            ('hau-phat/1-03-cap-nhat-cho-duyet-soan-thao.svg', 'Trạng thái chờ duyệt cập nhật (Người soạn)'),
        ]),
        ('4.2.12', 'Dừng phát bản tin', 'dung-phat-ban-tin', [
            ('hau-phat/2-01-dung-phat-ban-tin.svg', 'Hộp thoại Dừng phát bản tin'),
            ('hau-phat/2-02-dung-phat-co-cap-nhat-cho-duyet.svg', 'Dừng phát khi có cập nhật chờ duyệt'),
            ('hau-phat/2-03-dung-phat-loi-trong-ly-do.svg', 'Lỗi để trống lý do dừng'),
        ]),
        ('4.2.13', 'Duyệt/từ chối cập nhật nội dung', 'duyet-tu-choi-cap-nhat', [
            ('hau-phat/3-01-duyet-cap-nhat-dang-phat-bat-otp.svg', 'Duyệt cập nhật bản tin Đang phát (bật OTP)'),
            ('hau-phat/3-02-duyet-cap-nhat-da-dung-tat-otp.svg', 'Duyệt cập nhật bản tin Đã dừng (tắt OTP)'),
            ('hau-phat/3-03-tu-choi-cap-nhat-noi-dung.svg', 'Từ chối yêu cầu cập nhật nội dung'),
        ]),
        ('4.2.14', 'Thu hồi cập nhật nội dung', 'thu-hoi-cap-nhat', [
            ('hau-phat/4-01-thu-hoi-cap-nhat-noi-dung.svg', 'Hộp thoại xác nhận Thu hồi cập nhật'),
        ]),
        ('4.2.15', 'Phát lại bản tin sau khi dừng', 'phat-lai-ban-tin', [
            ('hau-phat/5-01-phat-lai-bat-otp.svg', 'Hộp thoại Phát lại bản tin (bật OTP)'),
            ('hau-phat/5-02-phat-lai-tat-otp.svg', 'Hộp thoại Phát lại bản tin (tắt OTP)'),
        ]),
    ]),
    ('4.3', 'Module 4.3 – Theo dõi và báo cáo', [
        ('4.3.1', 'Xem danh sách báo cáo chiến dịch', 'xem-danh-sach-bao-cao', [
            ('bao-cao/1-01-danh-sach-bao-cao-chien-dich.svg', 'Danh sách báo cáo chiến dịch'),
            ('bao-cao/1-02-danh-sach-bao-cao-loc-dang-phat.svg', 'Lọc theo trạng thái Đang phát'),
        ]),
        ('4.3.2', 'Xem báo cáo chi tiết chiến dịch', 'xem-bao-cao-chi-tiet', [
            ('bao-cao/2-01-bao-cao-chi-tiet-dang-phat.svg', 'Báo cáo chi tiết chiến dịch Đang phát'),
            ('bao-cao/2-02-bao-cao-chi-tiet-da-ket-thuc.svg', 'Báo cáo chi tiết chiến dịch Đã kết thúc'),
            ('bao-cao/2-03-bao-cao-loc-cell-loi.svg', 'Lọc danh sách cell theo kết quả Lỗi'),
        ]),
        ('4.3.3', 'Xuất báo cáo', 'xuat-bao-cao', [
            ('bao-cao/3-01-xuat-bao-cao-thanh-cong.svg', 'Xuất báo cáo kèm thông báo kết quả'),
        ]),
    ]),
    ('4.4', 'Module 4.4 – Quản lý mẫu tin', [
        ('4.4.1', 'Xem danh sách mẫu tin', 'xem-danh-sach-mau-tin', [
            ('danh-muc/1-01-ds-mau-tin-chi-xem.svg', 'Danh sách mẫu tin (chỉ có quyền Xem)'),
            ('danh-muc/1-02-ds-mau-tin-quan-tri.svg', 'Danh sách mẫu tin (đủ quyền quản trị)'),
        ]),
        ('4.4.2', 'Xem chi tiết mẫu tin', 'xem-chi-tiet-mau-tin', [
            ('danh-muc/1-03-xem-chi-tiet-mau-tin.svg', 'Hộp thoại Xem chi tiết mẫu tin'),
        ]),
        ('4.4.3', 'Thêm mẫu tin', 'them-mau-tin', [
            ('danh-muc/1-04-them-mau-tin.svg', 'Hộp thoại Thêm mẫu tin'),
            ('danh-muc/1-07-them-mau-tin-da-nhap.svg', 'Hộp thoại Thêm mẫu tin, đã nhập đủ'),
            ('danh-muc/1-08-them-mau-tin-bao-loi.svg', 'Hộp thoại Thêm mẫu tin, báo lỗi khi Lưu'),
        ]),
        ('4.4.4', 'Sửa mẫu tin', 'sua-mau-tin', [
            ('danh-muc/1-05-sua-mau-tin.svg', 'Hộp thoại Sửa mẫu tin'),
        ]),
        ('4.4.5', 'Cập nhật trạng thái mẫu tin', 'cap-nhat-trang-thai-mau-tin', [
            ('danh-muc/1-06-cap-nhat-trang-thai-mau-tin.svg', 'Hộp thoại Ngừng hoạt động / Hoạt động mẫu tin'),
        ]),
    ]),
    ('4.5', 'Module 4.5 – Quản lý danh mục', [
        ('4.5.1', 'Xem danh sách mức ưu tiên CMAS', 'xem-danh-sach-cmas', [
            ('danh-muc/2-01-ds-muc-uu-tien-cmas.svg', 'Danh sách 9 mức ưu tiên CMAS (6 cột)'),
            ('danh-muc/2-04-ds-muc-uu-tien-mac-dinh-4371.svg', 'Danh sách khi mức mặc định khác 4370 (4370 không ngừng được)'),
        ]),
        ('4.5.2', 'Cập nhật trạng thái mức ưu tiên CMAS', 'cap-nhat-trang-thai-cmas', [
            ('danh-muc/2-02-cap-nhat-trang-thai-cmas.svg', 'Hộp thoại xác nhận Ngừng hoạt động mức ưu tiên'),
            ('danh-muc/2-03-cap-nhat-trang-thai-cmas-loi.svg', 'Báo lỗi – trạng thái đã bị người khác đổi'),
        ]),
        ('4.5.3', 'Tra cứu danh sách Cell', 'tra-cuu-danh-sach-cell', [
            ('danh-muc/3-01-tra-cuu-ds-cell.svg', 'Màn hình Tra cứu danh sách Cell (15 cột phẳng)'),
            ('danh-muc/3-02-tra-cuu-ds-cell-loc-tinh-4g.svg', 'Lọc theo Tỉnh Đà Nẵng & 4G'),
        ]),
    ]),
    ('4.6', 'Module 4.6 – Quản trị người dùng', [
        ('4.6.1', 'Xem danh sách tài khoản', 'xem-danh-sach-tai-khoan', [
            ('nguoi-dung/1-01-danh-sach-tai-khoan.svg', 'Danh sách tài khoản (đa vai trò, tạm khoá, đã khoá)'),
        ]),
        ('4.6.2', 'Thêm tài khoản', 'them-tai-khoan', [
            ('nguoi-dung/1-02-them-tai-khoan.svg', 'Hộp thoại Thêm tài khoản'),
            ('nguoi-dung/1-02b-them-tai-khoan-chon-vai-tro.svg', 'Thêm tài khoản – danh sách Vai trò đang mở'),
            ('nguoi-dung/1-02c-them-tai-khoan-thanh-cong.svg', 'Thêm tài khoản thành công – thông báo mật khẩu mặc định'),
        ]),
        ('4.6.3', 'Sửa tài khoản', 'sua-tai-khoan', [
            ('nguoi-dung/1-03-sua-tai-khoan.svg', 'Hộp thoại Sửa tài khoản (đa vai trò)'),
        ]),
        ('4.6.4', 'Khoá / Mở khoá tài khoản', 'khoa-mo-khoa-tai-khoan', [
            ('nguoi-dung/1-04-khoa-tai-khoan.svg', 'Hộp thoại Khoá tài khoản'),
            ('nguoi-dung/1-05-mo-khoa-tai-khoan.svg', 'Hộp thoại Mở khoá tài khoản'),
            ('nguoi-dung/1-06-mo-tam-khoa-tai-khoan.svg', 'Hộp thoại Mở tạm khoá tài khoản'),
        ]),
        ('4.6.5', 'Đặt lại mật khẩu', 'dat-lai-mat-khau', [
            ('nguoi-dung/1-07-dat-lai-mat-khau.svg', 'Hộp thoại Đặt lại mật khẩu'),
        ]),
        ('4.6.6', 'Import tài khoản', 'import-tai-khoan', [
            ('nguoi-dung/1-08-import-tai-khoan.svg', 'Hộp thoại Import tài khoản kèm bảng xem trước'),
        ]),
        ('4.6.7', 'Xem danh sách vai trò', 'xem-danh-sach-vai-tro', [
            ('nguoi-dung/2-01-danh-sach-vai-tro-ma-tran-quyen.svg', 'Danh sách vai trò & Ma trận 38 quyền'),
        ]),
        ('4.6.8', 'Thêm vai trò', 'them-vai-tro', [
            ('nguoi-dung/2-02-them-vai-tro.svg', 'Hộp thoại Thêm vai trò'),
        ]),
        ('4.6.9', 'Sửa vai trò', 'sua-vai-tro', [
            ('nguoi-dung/2-03-sua-vai-tro.svg', 'Hộp thoại Sửa vai trò'),
        ]),
        ('4.6.10', 'Xoá vai trò', 'xoa-vai-tro', [
            ('nguoi-dung/2-04-xoa-vai-tro.svg', 'Hộp thoại xác nhận Xoá vai trò'),
        ]),
        ('4.6.11', 'Gán quyền cho vai trò', 'gan-quyen-cho-vai-tro', [
            ('nguoi-dung/2-05-gan-quyen-cho-vai-tro.svg', 'Hộp thoại Gán 38 quyền (tự chọn & khoá quyền phụ thuộc ⓘ)'),
        ]),
    ]),
    ('4.7', 'Module 4.7 – Quản trị hệ thống', [
        ('4.7.1', 'Cấu hình tham số hệ thống', 'cau-hinh-tham-so', [
            ('tham-so-ip/0-1-man-khong.svg', 'Toàn màn – Giới hạn IP = Không'),
            ('tham-so-ip/0-2-man-co-dang-focus.svg', 'Toàn màn – Giới hạn IP = Có (đang nhập)'),
            ('tham-so-ip/0-3-man-co-da-nhap.svg', 'Toàn màn – Giới hạn IP = Có (đã nhập dải IP)'),
            ('tham-so-ip/1-khong.svg', 'Khung IP – Không giới hạn'),
            ('tham-so-ip/2-co-dang-focus.svg', 'Khung IP – Có (focus)'),
            ('tham-so-ip/3-co-loi-de-trong.svg', 'Khung IP – lỗi để trống dải IP'),
            ('tham-so-ip/4-co-da-nhap.svg', 'Khung IP – đã nhập dải IP'),
            ('tham-so-ip/4b-co-loi-dinh-dang.svg', 'Khung IP – lỗi sai định dạng'),
            ('tham-so-ip/4c-co-loi-thieu-ip-dang-dung.svg', 'Khung IP – lỗi không chứa IP đang dùng'),
            ('tham-so-ip/5-muc-uu-tien-dropdown-mo.svg', 'Dropdown Mức ưu tiên mặc định mở'),
            ('tham-so-ip/6-muc-uu-tien-da-doi.svg', 'Đã đổi Mức ưu tiên mặc định'),
            ('tham-so-ip/7-otp-mac-dinh.svg', 'Khung OTP – mặc định (Bật)'),
            ('tham-so-ip/8-otp-tat.svg', 'Khung OTP – Tắt'),
            ('tham-so-ip/9-otp-loi.svg', 'Khung OTP – lỗi giá trị'),
        ]),
        ('4.7.2', 'Xem nhật ký hệ thống', 'xem-nhat-ky-he-thong', [
            ('nguoi-dung/3-01-nhat-ky-he-thong.svg', 'Màn hình Nhật ký hệ thống (10 cột + 6 bộ lọc)'),
        ]),
    ]),
]

# Verify every file exists, build per-feature zips and master zip
master_zip_path = os.path.join(ROOT, 'svg-tat-ca-man-hinh.zip')
total_svgs = 0
total_feats = 0

with zipfile.ZipFile(master_zip_path, 'w', zipfile.ZIP_DEFLATED) as mz:
    for mod_code, mod_title, feats in MODULES:
        for fcode, fname, slug, items in feats:
            total_feats += 1
            total_svgs += len(items)
            for rel, _ in items:
                full = os.path.join(ROOT, rel)
                assert os.path.exists(full), f"Missing SVG: {full}"
                mz.write(full, f"{mod_code}/{fcode}-{slug}/{os.path.basename(rel)}")
            if len(items) >= 2:
                fzip = os.path.join(ZIPS_DIR, f"{fcode}-{slug}.zip")
                with zipfile.ZipFile(fzip, 'w', zipfile.ZIP_DEFLATED) as fz:
                    for rel, _ in items:
                        fz.write(os.path.join(ROOT, rel), os.path.basename(rel))

# Build screens/svg/index.html organized by all 42 individual SRS functions!
nav_links = ' '.join(f'<a class="pill" href="#m-{mc.replace(".", "-")}">{mc}</a>' for mc, _, _ in MODULES)
sections_html = []
for mod_code, mod_title, feats in MODULES:
    f_blocks = []
    for fcode, fname, slug, items in feats:
        zip_btn = f'<a class="dl sm" href="zips/{fcode}-{slug}.zip" download>⬇ Tải tất cả {len(items)} SVG (.zip)</a>' if len(items) >= 2 else f'<a class="dl sm" href="{items[0][0]}" download>⬇ Tải SVG</a>'
        cards = []
        for rel, desc in items:
            bn = os.path.basename(rel)
            cards.append(f'''<div class="c">
  <a href="{rel}" target="_blank"><img src="{rel}" loading="lazy" alt="{html.escape(desc)}"></a>
  <p><b>{html.escape(desc)}</b><br><span class="fn">{html.escape(bn)}</span></p>
  <div class="acts"><a class="dl sm" href="{rel}" download>⬇ Tải .svg</a><a class="dl sm sec" href="{rel}" target="_blank">Xem ảnh</a></div>
</div>''')
        f_blocks.append(f'''<section class="feat" id="f-{fcode.replace('.', '-')}" data-search="{html.escape((fcode + ' ' + fname + ' ' + ' '.join(d for _, d in items)).lower())}">
  <div class="fhd"><h3><span class="code">{fcode}</span> {html.escape(fname)} <span class="cnt">({len(items)} SVG)</span></h3><div class="sp"></div>{zip_btn}</div>
  <div class="g">{''.join(cards)}</div>
</section>''')
    sections_html.append(f'''<div class="mod" id="m-{mod_code.replace('.', '-')}">
  <h2>{html.escape(mod_title)} <span class="cnt">({len(feats)} chức năng)</span></h2>
  {''.join(f_blocks)}
</div>''')

out_html = f'''<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mục lục SVG theo từng chức năng SRS (42 chức năng) – CMS Cell Broadcast</title>
<link rel="stylesheet" href="../../fonts/public-sans.css"><style>
*{{box-sizing:border-box}}
body{{font:15px/1.5 "Public Sans",Arial,sans-serif;color:#1b2330;background:#f7f8fa;margin:0;padding:0}}
header{{position:sticky;top:0;z-index:20;background:#fff;border-bottom:1px solid #d5d9df;padding:12px 24px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}}
header h1{{font-size:18px;margin:0;white-space:nowrap}}
.pills{{display:flex;gap:6px;flex-wrap:wrap}}
.pill{{background:#eef2f9;color:#4767a4;padding:4px 10px;border-radius:3px;text-decoration:none;font-weight:600;font-size:13px}}
.pill:hover{{background:#4767a4;color:#fff}}
.q{{padding:6px 10px;border:1px solid #c6ccd4;border-radius:3px;font:inherit;font-size:14px;width:240px}}
.sp{{flex:1}}
main{{max-width:1360px;margin:0 auto;padding:18px 24px 48px}}
.mod{{margin-top:26px}}
.mod>h2{{font-size:20px;margin:0 0 12px;padding-bottom:6px;border-bottom:2px solid #4767a4;color:#1b2330}}
.feat{{background:#fff;border:1px solid #d5d9df;border-radius:4px;padding:14px 16px;margin-bottom:14px}}
.fhd{{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px}}
.fhd h3{{font-size:16px;margin:0;display:flex;align-items:center;gap:8px;flex-wrap:wrap}}
.code{{background:#4767a4;color:#fff;padding:2px 7px;border-radius:2px;font-size:13px;font-weight:600}}
.cnt{{color:#666;font-weight:400;font-size:13px}}
.g{{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}}
.c{{border:1px solid #e1e4ea;border-radius:3px;padding:10px;background:#fafbfc;display:flex;flex-direction:column;gap:8px}}
.c img{{width:100%;height:190px;object-fit:contain;background:#fff;border:1px solid #eaedf2}}
.c p{{margin:0;font-size:13.5px;flex:1}}
.fn{{color:#767676;font-size:12px;font-family:monospace;word-break:break-all}}
.acts{{display:flex;gap:8px;align-items:center}}
.dl{{display:inline-block;background:#4767a4;color:#fff;padding:6px 12px;border-radius:2px;text-decoration:none;font-weight:600;font-size:13.5px;white-space:nowrap}}
.dl:hover{{background:#3a5791}}
.dl.sm{{padding:4px 10px;font-size:13px}}
.dl.sec{{background:#fff;color:#333;border:1px solid #d5d9df}}
.dl.sec:hover{{background:#f0f2f5}}
.note{{background:#fff;border:1px solid #d5d9df;border-left:4px solid #4767a4;padding:10px 14px;border-radius:3px;font-size:14px;margin-bottom:14px}}
</style></head><body>
<header>
  <h1>SVG theo từng chức năng SRS ({total_feats} chức năng · {total_svgs} SVG)</h1>
  <div class="pills">{nav_links}</div>
  <input class="q" id="q" type="search" placeholder="Lọc nhanh (vd: 4.6.4, OTP, khoá…)">
  <div class="sp"></div>
  <a class="dl" href="svg-tat-ca-man-hinh.zip" download>⬇ Tải tất cả 42 chức năng (.zip)</a>
</header>
<main>
  <div class="note"><b>Cách đưa vào Figma:</b> Bấm <b>⬇ Tải .svg</b> ở từng màn hình (hoặc <b>⬇ Tải .zip</b> theo từng chức năng rồi giải nén) → kéo thẳng file <code>.svg</code> vào Figma. Phông chữ chuẩn: <b>Public Sans</b>.</div>
  {''.join(sections_html)}
</main>
<script>
document.getElementById('q').addEventListener('input', e => {{
  const v = e.target.value.trim().toLowerCase();
  document.querySelectorAll('.feat').forEach(el => {{
    el.style.display = !v || el.dataset.search.includes(v) ? '' : 'none';
  }});
  document.querySelectorAll('.mod').forEach(m => {{
    const any = [...m.querySelectorAll('.feat')].some(el => el.style.display !== 'none');
    m.style.display = any ? '' : 'none';
  }});
}});
</script></body></html>'''

with open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8') as f:
    f.write(out_html)

print(f"Generated per-feature catalog: {total_feats} functions, {total_svgs} SVGs, master zip={os.path.getsize(master_zip_path)} bytes.")
