import os, zipfile, html, unicodedata

ROOT = os.path.join(os.path.dirname(__file__), '../../screens/svg')
ZIPS_DIR = os.path.join(ROOT, 'zips')
os.makedirs(ZIPS_DIR, exist_ok=True)

# Tên file SVG = <màn hình>-<biến thể>, ngắn gọn, không có số, VD huy-ban-tin-cho-phat.svg (anna 29/12)
MODULES = [
    ('4.1', 'Module 4.1 – Truy cập', [
        ('4.1.1', 'Đăng nhập', 'dang-nhap', [
            ('truy-cap/dang-nhap.svg', 'Màn hình đăng nhập mặc định'),
            ('truy-cap/dang-nhap-sai-thong-tin.svg', 'Đăng nhập – biến thể báo lỗi đại diện'),
            ('truy-cap/otp.svg', 'Màn hình xác thực OTP mặc định'),
            ('truy-cap/otp-sai.svg', 'Xác thực OTP – biến thể báo lỗi đại diện'),
        ]),
        ('4.1.2', 'Đổi mật khẩu', 'doi-mat-khau', [
            ('truy-cap/doi-mat-khau.svg', 'Hộp thoại Đổi mật khẩu mặc định'),
            ('truy-cap/doi-mat-khau-yeu.svg', 'Đổi mật khẩu – biến thể báo lỗi đại diện'),
        ]),
        ('4.1.3', 'Đăng xuất', 'dang-xuat', [
            ('truy-cap/dang-xuat-menu.svg', 'Menu tài khoản (chọn Đăng xuất)'),
            ('truy-cap/dang-xuat-chua-luu.svg', 'Đăng xuất khi có dữ liệu chưa lưu – hộp xác nhận'),
        ]),
    ]),
    ('4.2', 'Module 4.2 – Quản lý bản tin', [
        ('4.2.1', 'Xem danh sách bản tin', 'xem-danh-sach-ban-tin', [
            ('danh-sach-ban-tin/ds-ban-tin.svg', 'Màn hình danh sách mặc định'),
            ('danh-sach-ban-tin/ds-ban-tin-nguoi-duyet.svg', 'Người phê duyệt – bản tin có cập nhật chờ duyệt'),
            ('danh-sach-ban-tin/ds-ban-tin-loc-trang-thai.svg', 'Dropdown Trạng thái đang mở'),
            ('danh-sach-ban-tin/ds-ban-tin-loc-vung-phat.svg', 'Dropdown Vùng phát đang mở'),
            ('danh-sach-ban-tin/ds-ban-tin-tim-vung-phat.svg', 'Tìm kiếm trong dropdown Vùng phát'),
            ('danh-sach-ban-tin/ds-ban-tin-loc-nguoi-soan.svg', 'Dropdown Người soạn đang mở'),
            ('danh-sach-ban-tin/ds-ban-tin-loc-muc-uu-tien.svg', 'Dropdown Mức ưu tiên đang mở'),
            ('danh-sach-ban-tin/ds-ban-tin-loi-ngay.svg', 'Lỗi kiểm tra Từ ngày > Đến ngày'),
            ('danh-sach-ban-tin/ds-ban-tin-rong.svg', 'Trạng thái không có bản tin phù hợp'),
        ]),
        ('4.2.2', 'Tạo bản tin', 'tao-ban-tin', [
            ('bien-the/tao-ban-tin.svg', 'Toàn màn – chưa nhập dữ liệu'),
            ('bien-the/tao-ban-tin-theo-mau.svg', 'Toàn màn – đã điền đủ (theo mẫu, hẹn giờ)'),
            ('bien-the/tao-ban-tin-soan-tu-do.svg', 'Toàn màn – đã điền đủ (soạn tự do)'),
            ('bien-the/tao-ban-tin-chua-luu.svg', 'Toàn màn – hỏi khi rời màn hình có dữ liệu chưa lưu'),
            ('bien-the/noi-dung-chua-chon-mau.svg', 'Nội dung – theo mẫu chưa chọn'),
            ('bien-the/noi-dung-chon-mau.svg', 'Nội dung – dropdown Mẫu tin mở'),
            ('bien-the/noi-dung-tim-mau.svg', 'Nội dung – tìm kiếm Mẫu tin'),
            ('bien-the/noi-dung-tim-mau-rong.svg', 'Nội dung – tìm mẫu không có kết quả'),
            ('bien-the/noi-dung-da-chon-mau.svg', 'Nội dung – đã chọn mẫu (hiện ô biến)'),
            ('bien-the/noi-dung-da-nhap-bien.svg', 'Nội dung – đã nhập giá trị biến'),
            ('bien-the/noi-dung-bien-sai-dang.svg', 'Nội dung – lỗi biến sai dạng'),
            ('bien-the/tieu-de-qua-dai.svg', 'Nội dung – lỗi tiêu đề quá dài'),
            ('bien-the/noi-dung-soan-tu-do.svg', 'Nội dung – soạn tự do'),
            ('bien-the/tieu-de-co-dinh.svg', 'Nội dung – tiêu đề cố định'),
            ('bien-the/tieu-de-tu-nhap.svg', 'Nội dung – tiêu đề tự nhập'),
            ('bien-the/noi-dung-qua-dai.svg', 'Nội dung – lỗi vượt số ký tự'),
            ('bien-the/vung-phat-chua-chon.svg', 'Vùng phát – chưa chọn'),
            ('bien-the/vung-phat-dang-chon.svg', 'Vùng phát – dropdown cây mở'),
            ('bien-the/vung-phat-mot-phan-tinh.svg', 'Vùng phát – chọn một phần tỉnh'),
            ('bien-the/vung-phat-ca-tinh.svg', 'Vùng phát – chọn cả tỉnh'),
            ('bien-the/vung-phat-tim-kiem.svg', 'Vùng phát – tìm kiếm xã/tỉnh'),
            ('bien-the/vung-phat-tim-rong.svg', 'Vùng phát – tìm không có kết quả'),
            ('bien-the/vung-phat-da-chon.svg', 'Vùng phát – đã chọn kèm kết quả cell'),
            ('bien-the/vung-phat-xa-thieu-cell.svg', 'Vùng phát – cảnh báo xã chưa có cell'),
            ('bien-the/vung-phat-loi-chua-chon.svg', 'Vùng phát – lỗi chưa chọn vùng'),
            ('bien-the/phat-ngay.svg', 'Tham số – phát ngay sau khi duyệt'),
            ('bien-the/hen-gio.svg', 'Tham số – hẹn giờ phát'),
            ('bien-the/hen-gio-da-nhap.svg', 'Tham số – đã nhập giờ hẹn'),
            ('bien-the/hen-gio-loi.svg', 'Tham số – lỗi giờ hẹn / chu kỳ / thời điểm hết hạn'),
            ('bien-the/het-han-chon-nhanh.svg', 'Tham số – chọn nhanh thời điểm hết hạn'),
            ('bien-the/tao-ban-tin-muc-uu-tien.svg', 'Tham số – đổi mức ưu tiên CMAS'),
            ('bien-the/xem-truoc-trong.svg', 'Xem trước điện thoại – trống'),
            ('bien-the/xem-truoc-chua-nhap-bien.svg', 'Xem trước – chưa nhập biến'),
            ('bien-the/xem-truoc-da-nhap-bien.svg', 'Xem trước – đã nhập đủ biến'),
        ]),
        ('4.2.3', 'Lưu nháp', 'luu-nhap', [
            ('luu-nhap/luu-nhap-loi.svg', 'Lưu nháp – biến thể báo lỗi đại diện'),
            ('luu-nhap/luu-nhap-thanh-cong.svg', 'Lưu nháp thành công bản tin mới'),
            ('luu-nhap/luu-nhap-da-doi-trang-thai.svg', 'Cảnh báo bản tin đã đổi trạng thái'),
        ]),
        ('4.2.4', 'Sửa bản tin', 'sua-ban-tin', [
            ('luu-nhap/sua-ban-tin-bi-tu-choi.svg', 'Màn hình sửa bản tin Bị từ chối'),
            ('luu-nhap/sua-ban-tin-thanh-cong.svg', 'Lưu bản tin Bị từ chối về Nháp'),
        ]),
        ('4.2.5', 'Gửi duyệt bản tin', 'gui-duyet-ban-tin', [
            ('bien-the/gui-duyet-loi-man-tao.svg', 'Lỗi gửi duyệt khi thiếu thông tin (tại Tạo/Sửa)'),
            ('chi-tiet-ban-tin/gui-duyet-loi-man-chi-tiet.svg', 'Lỗi gửi duyệt khi thiếu thông tin (tại Chi tiết)'),
        ]),
        ('4.2.6', 'Thu hồi bản tin', 'thu-hoi-ban-tin', [
            ('thao-tac-ban-tin/thu-hoi-cho-duyet.svg', 'Hộp thoại Thu hồi bản tin Chờ duyệt'),
            ('thao-tac-ban-tin/thu-hoi-cho-phat.svg', 'Hộp thoại Thu hồi bản tin Chờ phát'),
        ]),
        ('4.2.7', 'Huỷ bản tin', 'huy-ban-tin', [
            ('thao-tac-ban-tin/huy-ban-tin-nhap.svg', 'Hộp thoại Huỷ bản tin Nháp'),
            ('thao-tac-ban-tin/huy-ban-tin-cho-phat.svg', 'Hộp thoại Huỷ bản tin Chờ phát'),
        ]),
        ('4.2.8', 'Duyệt và phát bản tin', 'duyet-va-phat-ban-tin', [
            ('thao-tac-ban-tin/duyet-phat-co-otp.svg', 'Hộp thoại Duyệt và phát (bật OTP)'),
            ('thao-tac-ban-tin/duyet-phat-khong-otp.svg', 'Hộp thoại Duyệt và phát (tắt OTP)'),
            ('thao-tac-ban-tin/duyet-phat-hen-gio.svg', 'Hộp thoại Duyệt bản tin hẹn giờ'),
        ]),
        ('4.2.9', 'Từ chối bản tin', 'tu-choi-ban-tin', [
            ('thao-tac-ban-tin/tu-choi-ban-tin.svg', 'Hộp thoại Từ chối bản tin'),
            ('thao-tac-ban-tin/tu-choi-ban-tin-thieu-ly-do.svg', 'Lỗi để trống lý do từ chối'),
        ]),
        ('4.2.10', 'Xem chi tiết bản tin', 'xem-chi-tiet-ban-tin', [
            ('chi-tiet-ban-tin/chi-tiet-nhap.svg', 'Chi tiết bản tin Nháp'),
            ('chi-tiet-ban-tin/chi-tiet-cho-duyet.svg', 'Chi tiết bản tin Chờ duyệt (Người phê duyệt)'),
            ('chi-tiet-ban-tin/chi-tiet-bi-tu-choi.svg', 'Chi tiết bản tin Bị từ chối'),
            ('chi-tiet-ban-tin/chi-tiet-cho-phat.svg', 'Chi tiết bản tin Chờ phát (hẹn giờ)'),
            ('chi-tiet-ban-tin/chi-tiet-dang-phat.svg', 'Chi tiết bản tin Đang phát'),
            ('chi-tiet-ban-tin/chi-tiet-loc-cell.svg', 'Dropdown lọc kết quả theo cell đang mở'),
            ('chi-tiet-ban-tin/chi-tiet-cell-loi.svg', 'Lọc chỉ hiển thị các cell Lỗi'),
            ('chi-tiet-ban-tin/chi-tiet-cap-nhat-cho-duyet.svg', 'Bản tin đang có yêu cầu cập nhật chờ duyệt'),
            ('chi-tiet-ban-tin/lich-su-phien-ban-du-cot.svg', 'Khung Lịch sử phiên bản nội dung – đủ 10 cột khi kéo hết thanh cuộn ngang'),
            ('chi-tiet-ban-tin/chi-tiet-da-dung.svg', 'Chi tiết bản tin Đã dừng'),
            ('chi-tiet-ban-tin/chi-tiet-het-han.svg', 'Chi tiết bản tin Hết hạn'),
            ('chi-tiet-ban-tin/chi-tiet-da-huy.svg', 'Chi tiết bản tin Đã huỷ'),
        ]),
        ('4.2.11', 'Gửi duyệt cập nhật nội dung bản tin', 'gui-duyet-cap-nhat', [
            ('hau-phat/cap-nhat-noi-dung.svg', 'Hộp thoại Cập nhật nội dung'),
            ('hau-phat/cap-nhat-chua-thay-doi.svg', 'Lỗi nội dung chưa thay đổi'),
            ('hau-phat/cap-nhat-cho-duyet.svg', 'Trạng thái chờ duyệt cập nhật (Người soạn)'),
        ]),
        ('4.2.12', 'Dừng phát bản tin', 'dung-phat-ban-tin', [
            ('hau-phat/dung-phat.svg', 'Hộp thoại Dừng phát bản tin'),
            ('hau-phat/dung-phat-co-cap-nhat.svg', 'Dừng phát khi có cập nhật chờ duyệt'),
            ('hau-phat/dung-phat-thieu-ly-do.svg', 'Lỗi để trống lý do dừng'),
        ]),
        ('4.2.13', 'Duyệt/từ chối cập nhật nội dung', 'duyet-tu-choi-cap-nhat', [
            ('hau-phat/duyet-cap-nhat-dang-phat.svg', 'Duyệt cập nhật bản tin Đang phát (bật OTP)'),
            ('hau-phat/duyet-cap-nhat-da-dung.svg', 'Duyệt cập nhật bản tin Đã dừng (tắt OTP)'),
            ('hau-phat/tu-choi-cap-nhat.svg', 'Từ chối yêu cầu cập nhật nội dung'),
        ]),
        ('4.2.14', 'Thu hồi cập nhật nội dung', 'thu-hoi-cap-nhat', [
            ('hau-phat/thu-hoi-cap-nhat.svg', 'Hộp thoại xác nhận Thu hồi cập nhật'),
        ]),
        ('4.2.15', 'Phát lại bản tin sau khi dừng', 'phat-lai-ban-tin', [
            ('hau-phat/phat-lai-co-otp.svg', 'Hộp thoại Phát lại bản tin (bật OTP)'),
            ('hau-phat/phat-lai-khong-otp.svg', 'Hộp thoại Phát lại bản tin (tắt OTP)'),
        ]),
    ]),
    ('4.3', 'Module 4.3 – Theo dõi và báo cáo', [
        ('4.3.1', 'Xem danh sách báo cáo chiến dịch', 'xem-danh-sach-bao-cao', [
            ('bao-cao/ds-bao-cao.svg', 'Danh sách báo cáo chiến dịch'),
            ('bao-cao/ds-bao-cao-dang-phat.svg', 'Lọc theo trạng thái Đang phát'),
        ]),
        ('4.3.2', 'Xem báo cáo chi tiết chiến dịch', 'xem-bao-cao-chi-tiet', [
            ('bao-cao/bao-cao-dang-phat.svg', 'Báo cáo chi tiết chiến dịch Đang phát'),
            ('bao-cao/bao-cao-da-ket-thuc.svg', 'Báo cáo chi tiết chiến dịch Đã kết thúc'),
            ('bao-cao/bao-cao-cell-loi.svg', 'Lọc danh sách cell theo kết quả Lỗi'),
        ]),
        ('4.3.3', 'Xuất báo cáo', 'xuat-bao-cao', [
            ('bao-cao/xuat-bao-cao.svg', 'Xuất báo cáo kèm thông báo kết quả'),
            ('bao-cao/file-excel-bao-cao.svg', 'File Excel báo cáo sau khi xuất'),
        ]),
    ]),
    ('4.4', 'Module 4.4 – Quản lý mẫu tin', [
        ('4.4.1', 'Xem danh sách mẫu tin', 'xem-danh-sach-mau-tin', [
            ('danh-muc/ds-mau-tin.svg', 'Danh sách mẫu tin (đủ quyền quản trị)'),
            ('danh-muc/ds-mau-tin-ngung-hoat-dong.svg', 'Danh sách mẫu tin lọc Trạng thái Ngừng hoạt động'),
            ('danh-muc/ds-mau-tin-chi-xem.svg', 'Danh sách mẫu tin (chỉ có quyền Xem)'),
        ]),
        ('4.4.2', 'Xem chi tiết mẫu tin', 'xem-chi-tiet-mau-tin', [
            ('danh-muc/chi-tiet-mau-tin.svg', 'Hộp thoại Xem chi tiết mẫu tin'),
        ]),
        ('4.4.3', 'Thêm mẫu tin', 'them-mau-tin', [
            ('danh-muc/them-mau-tin.svg', 'Hộp thoại Thêm mẫu tin'),
            ('danh-muc/them-mau-tin-da-nhap.svg', 'Hộp thoại Thêm mẫu tin, đã nhập đủ'),
            ('danh-muc/them-mau-tin-loi.svg', 'Hộp thoại Thêm mẫu tin, báo lỗi khi Lưu'),
        ]),
        ('4.4.4', 'Sửa mẫu tin', 'sua-mau-tin', [
            ('danh-muc/sua-mau-tin.svg', 'Hộp thoại Sửa mẫu tin'),
        ]),
        ('4.4.5', 'Cập nhật trạng thái mẫu tin', 'cap-nhat-trang-thai-mau-tin', [
            ('danh-muc/trang-thai-mau-tin.svg', 'Hộp thoại xác nhận Ngừng hoạt động mẫu tin'),
            ('danh-muc/trang-thai-mau-tin-hoat-dong.svg', 'Hộp thoại xác nhận chuyển mẫu tin sang Hoạt động'),
        ]),
    ]),
    ('4.5', 'Module 4.5 – Quản lý danh mục', [
        ('4.5.1', 'Xem danh sách mức ưu tiên CMAS', 'xem-danh-sach-cmas', [
            ('danh-muc/ds-muc-uu-tien.svg', 'Danh sách 9 mức ưu tiên CMAS (6 cột)'),
            ('danh-muc/ds-muc-uu-tien-mac-dinh-4371.svg', 'Danh sách khi mức mặc định khác 4370 (4370 không ngừng được)'),
        ]),
        ('4.5.2', 'Cập nhật trạng thái mức ưu tiên CMAS', 'cap-nhat-trang-thai-cmas', [
            ('danh-muc/trang-thai-muc-uu-tien.svg', 'Hộp thoại xác nhận Ngừng hoạt động mức ưu tiên'),
            ('danh-muc/trang-thai-muc-uu-tien-hoat-dong.svg', 'Hộp thoại xác nhận chuyển mức ưu tiên sang Hoạt động'),
            ('danh-muc/trang-thai-muc-uu-tien-loi.svg', 'Báo lỗi – trạng thái đã bị người khác đổi'),
        ]),
        ('4.5.3', 'Tra cứu danh sách Cell', 'tra-cuu-danh-sach-cell', [
            ('danh-muc/ds-cell.svg', 'Màn hình Tra cứu danh sách Cell'),
            ('danh-muc/ds-cell-du-cot.svg', 'Bảng Danh sách Cell – đủ các cột khi kéo hết thanh cuộn ngang'),
            ('danh-muc/ds-cell-da-loc.svg', 'Lọc theo Tỉnh Đà Nẵng & 4G'),
        ]),
    ]),
    ('4.6', 'Module 4.6 – Quản trị người dùng', [
        ('4.6.1', 'Xem danh sách tài khoản', 'xem-danh-sach-tai-khoan', [
            ('nguoi-dung/ds-tai-khoan.svg', 'Danh sách tài khoản (đa vai trò, tạm khoá, đã khoá)'),
        ]),
        ('4.6.2', 'Thêm tài khoản', 'them-tai-khoan', [
            ('nguoi-dung/them-tai-khoan.svg', 'Hộp thoại Thêm tài khoản'),
            ('nguoi-dung/them-tai-khoan-chon-vai-tro.svg', 'Thêm tài khoản – danh sách Vai trò đang mở'),
            ('nguoi-dung/them-tai-khoan-thanh-cong.svg', 'Thêm tài khoản thành công – thông báo mật khẩu mặc định'),
        ]),
        ('4.6.3', 'Sửa tài khoản', 'sua-tai-khoan', [
            ('nguoi-dung/sua-tai-khoan.svg', 'Hộp thoại Sửa tài khoản (đa vai trò)'),
        ]),
        ('4.6.4', 'Khoá / Mở khoá tài khoản', 'khoa-mo-khoa-tai-khoan', [
            ('nguoi-dung/khoa-tai-khoan.svg', 'Hộp thoại Khoá tài khoản'),
            ('nguoi-dung/mo-khoa-tai-khoan.svg', 'Hộp thoại Mở khoá tài khoản'),
            ('nguoi-dung/mo-tam-khoa-tai-khoan.svg', 'Hộp thoại Mở tạm khoá tài khoản'),
        ]),
        ('4.6.5', 'Đặt lại mật khẩu', 'dat-lai-mat-khau', [
            ('nguoi-dung/dat-lai-mat-khau.svg', 'Hộp thoại Đặt lại mật khẩu'),
        ]),
        ('4.6.6', 'Import tài khoản', 'import-tai-khoan', [
            ('nguoi-dung/import-tai-khoan.svg', 'Hộp thoại Import tài khoản, bảng kết quả kiểm tra có dòng lỗi'),
            ('nguoi-dung/import-con-dong-loi.svg', 'Sau khi Nhập tài khoản, còn các dòng lỗi'),
            ('nguoi-dung/file-excel-mau-import.svg', 'File Excel mẫu tải từ nút Tải file mẫu'),
            ('nguoi-dung/file-excel-loi-import.svg', 'File Excel lỗi tải từ nút Tải file lỗi'),
        ]),
        ('4.6.7', 'Xem danh sách vai trò', 'xem-danh-sach-vai-tro', [
            ('nguoi-dung/ds-vai-tro.svg', 'Danh sách vai trò & Ma trận 38 quyền'),
        ]),
        ('4.6.8', 'Thêm vai trò', 'them-vai-tro', [
            ('nguoi-dung/them-vai-tro.svg', 'Hộp thoại Thêm vai trò'),
        ]),
        ('4.6.9', 'Sửa vai trò', 'sua-vai-tro', [
            ('nguoi-dung/sua-vai-tro.svg', 'Hộp thoại Sửa vai trò'),
        ]),
        ('4.6.10', 'Xoá vai trò', 'xoa-vai-tro', [
            ('nguoi-dung/xoa-vai-tro.svg', 'Hộp thoại xác nhận khi không có tài khoản nào đang sử dụng vai trò'),
            ('nguoi-dung/xoa-vai-tro-dang-su-dung.svg', 'Hộp thoại xác nhận khi có tài khoản đang sử dụng vai trò'),
            ('nguoi-dung/xoa-vai-tro-thanh-cong.svg', 'Xoá vai trò thành công'),
        ]),
        ('4.6.11', 'Gán quyền cho vai trò', 'gan-quyen-cho-vai-tro', [
            ('nguoi-dung/gan-quyen.svg', 'Hộp thoại Gán 38 quyền (tự chọn & khoá quyền phụ thuộc ⓘ)'),
        ]),
    ]),
    ('4.7', 'Module 4.7 – Quản trị hệ thống', [
        ('4.7.1', 'Cấu hình tham số hệ thống', 'cau-hinh-tham-so', [
            ('tham-so-ip/tham-so.svg', 'Toàn màn – Giới hạn IP = Không'),
            ('tham-so-ip/tham-so-dang-nhap-ip.svg', 'Toàn màn – Giới hạn IP = Có (đang nhập)'),
            ('tham-so-ip/tham-so-da-nhap-ip.svg', 'Toàn màn – Giới hạn IP = Có (đã nhập dải IP)'),
            ('tham-so-ip/gioi-han-ip-khong.svg', 'Khung IP – Không giới hạn'),
            ('tham-so-ip/gioi-han-ip-dang-nhap.svg', 'Khung IP – Có (focus)'),
            ('tham-so-ip/gioi-han-ip-de-trong.svg', 'Khung IP – lỗi để trống dải IP'),
            ('tham-so-ip/gioi-han-ip-da-nhap.svg', 'Khung IP – đã nhập dải IP'),
            ('tham-so-ip/gioi-han-ip-sai-dinh-dang.svg', 'Khung IP – lỗi sai định dạng'),
            ('tham-so-ip/gioi-han-ip-thieu-ip-dang-dung.svg', 'Khung IP – lỗi không chứa IP đang dùng'),
            ('tham-so-ip/tham-so-chon-muc-uu-tien.svg', 'Dropdown Mức ưu tiên mặc định mở'),
            ('tham-so-ip/tham-so-doi-muc-uu-tien.svg', 'Đã đổi Mức ưu tiên mặc định'),
            ('tham-so-ip/tham-so-otp-bat.svg', 'Khung OTP – mặc định (Bật)'),
            ('tham-so-ip/tham-so-otp-tat.svg', 'Khung OTP – Tắt'),
            ('tham-so-ip/tham-so-otp-loi.svg', 'Khung OTP – lỗi giá trị'),
        ]),
        ('4.7.2', 'Xem nhật ký hệ thống', 'xem-nhat-ky-he-thong', [
            ('nguoi-dung/nhat-ky.svg', 'Màn hình Nhật ký hệ thống (10 cột + 6 bộ lọc)'),
        ]),
    ]),
]

# Thứ tự file trong mọi zip = đúng thứ tự trên mục lục (anna 29/12): module / chức năng / 01-, 02-… theo thứ tự ảnh.
def ascii_slug(t):
    t = unicodedata.normalize('NFD', t.lower().replace('đ', 'd'))
    return '-'.join(''.join(c if c.isalnum() else ' ' for c in t if not unicodedata.combining(c)).split())
def mod_dir(code, title): return f"{code}-{ascii_slug(title.split('–', 1)[1])}"
def in_zip(i, rel): return f"{i:02d}-{os.path.basename(rel)}"

# Trang mục lục mở được ngay trong thư mục đã giải nén, không cần mạng
def offline_index():
    out = []
    for mc, mt, feats in MODULES:
        out.append(f'<h2>{html.escape(mt)}</h2>')
        for fc, fn, slug, items in feats:
            cards = ''.join(f'<a class="c" href="{mod_dir(mc, mt)}/{fc}-{slug}/{in_zip(i, rel)}" target="_blank"><img src="{mod_dir(mc, mt)}/{fc}-{slug}/{in_zip(i, rel)}" loading="lazy" alt=""><b>{i:02d}. {html.escape(d)}</b><span>{in_zip(i, rel)}</span></a>' for i, (rel, d) in enumerate(items, 1))
            out.append(f'<h3>{fc}. {html.escape(fn)}</h3><div class="g">{cards}</div>')
    return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Mục lục màn hình – CMS Cell Broadcast</title><style>body{font:15px/1.5 "Public Sans",Arial,sans-serif;color:#1b2330;max-width:1360px;margin:24px auto;padding:0 24px}h2{border-bottom:2px solid #4767a4;padding-bottom:6px;margin-top:32px}h3{font-size:16px;margin:18px 0 8px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}.c{border:1px solid #d5d9df;border-radius:3px;padding:10px;display:flex;flex-direction:column;gap:6px;color:inherit;text-decoration:none}.c img{width:100%;height:190px;object-fit:contain}.c span{color:#666;font:12px monospace}</style></head><body><h1>Mục lục màn hình theo chức năng SRS</h1>' + ''.join(out) + '</body></html>'

# Verify every file exists, build per-feature zips and master zip
master_zip_path = os.path.join(ROOT, 'svg-tat-ca-man-hinh.zip')
total_svgs = 0
total_feats = 0

with zipfile.ZipFile(master_zip_path, 'w', zipfile.ZIP_DEFLATED) as mz:
    mz.writestr('00-muc-luc.html', offline_index())
    for mod_code, mod_title, feats in MODULES:
        for fcode, fname, slug, items in feats:
            total_feats += 1
            total_svgs += len(items)
            for i, (rel, _) in enumerate(items, 1):
                full = os.path.join(ROOT, rel)
                assert os.path.exists(full), f"Missing SVG: {full}"
                mz.write(full, f"{mod_dir(mod_code, mod_title)}/{fcode}-{slug}/{in_zip(i, rel)}")
            if len(items) >= 2:
                fzip = os.path.join(ZIPS_DIR, f"{fcode}-{slug}.zip")
                with zipfile.ZipFile(fzip, 'w', zipfile.ZIP_DEFLATED) as fz:
                    for i, (rel, _) in enumerate(items, 1):
                        fz.write(os.path.join(ROOT, rel), in_zip(i, rel))

# Build screens/svg/index.html organized by all 42 individual SRS functions!
nav_links = ' '.join(f'<a class="pill" href="#m-{mc.replace(".", "-")}">{mc}</a>' for mc, _, _ in MODULES)
sections_html = []
for mod_code, mod_title, feats in MODULES:
    f_blocks = []
    for fcode, fname, slug, items in feats:
        zip_btn = f'<a class="dl sm" href="zips/{fcode}-{slug}.zip" download>⬇ Tải tất cả {len(items)} SVG (.zip)</a>' if len(items) >= 2 else f'<a class="dl sm" href="{items[0][0]}" download>⬇ Tải SVG</a>'
        cards = []
        for i, (rel, desc) in enumerate(items, 1):
            bn = os.path.basename(rel)
            cards.append(f'''<div class="c">
  <a href="{rel}" target="_blank"><img src="{rel}" loading="lazy" alt="{html.escape(desc)}"></a>
  <p><b>{i:02d}. {html.escape(desc)}</b><br><span class="fn">{html.escape(bn)}</span></p>
  <div class="acts"><a class="dl sm" href="{rel}" download>⬇ Tải .svg</a><a class="dl sm sec" href="{rel}" target="_blank">Xem ảnh</a></div>
</div>''')
        f_blocks.append(f'''<section class="feat" id="f-{fcode.replace('.', '-')}" data-search="{html.escape((fcode + ' ' + fname + ' ' + ' '.join(d + ' ' + os.path.basename(r) for r, d in items)).lower())}">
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
