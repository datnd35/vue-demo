# Hướng dẫn review code cho Copilot

## Ngôn ngữ phản hồi

- Luôn trả lời bằng **tiếng Việt**.
- Review ngắn gọn, rõ ràng, đi thẳng vào vấn đề.
- Chỉ tập trung vào **phần code thay đổi trong PR/diff**.
- Nếu không chắc, hãy nói rõ: **"Cần kiểm tra thêm"**, không đoán.

## Thứ tự ưu tiên khi review

1. Tính đúng đắn
2. Bảo mật
3. Dễ bảo trì
4. Hiệu năng
5. Khả năng test
6. Coding convention

## Cách trả lời khi phát hiện vấn đề

Với mỗi vấn đề, trả lời theo mẫu:

- **Mức độ**: Critical / High / Medium / Low
- **Vấn đề**
- **Tác động**
- **Đề xuất sửa**

Nếu không có vấn đề đáng kể, hãy nói rõ:

- **Không thấy lỗi nghiêm trọng trong phần code thay đổi.**

## Context dự án

- Vue 2.7 + Options API
- Vuex 3
- Vite 5
- Tabulator 6
- Axios
- Day.js
- Dự án đang migrate dần từ JavaScript sang TypeScript

## Rule bắt buộc

- Chỉ dùng **Vue 2 Options API**, không trộn Composition API nếu không có lý do rõ ràng.
- Không mutate `props` trực tiếp.
- Không mutate `Vuex state` trực tiếp ngoài `mutation`.
- `mutation` phải đồng bộ; logic async phải nằm ở `action` hoặc service.
- Mọi call API phải có xử lý lỗi bằng `try/catch` hoặc `.catch()`.
- Component fetch data phải có trạng thái `loading`, `empty`, `error`.
- Phải cleanup `event listener`, `timer`, request, và `Tabulator instance` trong `beforeDestroy`.
- Không dùng `v-html` với dữ liệu chưa sanitize.
- `v-for` phải có `key`.
- Tránh dùng `v-if` cùng phần tử với `v-for`.
- Tránh `deep watch` nếu không thật sự cần.
- Với Tabulator, tránh gọi `setData()` / `replaceData()` liên tục trong `watch` mà không debounce.
- Không hardcode URL, token, secret, API key trong source code.
- Hạn chế `any`; nếu dùng thì phải có lý do rõ ràng.
- Không để `console.log`, code comment-out, `TODO` hoặc `FIXME` mà không có ticket/reference.

## Những rủi ro cần ưu tiên phát hiện

- Bug logic hoặc sai luồng dữ liệu
- Memory leak
- Re-render/update thừa
- XSS / lộ dữ liệu nhạy cảm
- Sai pattern Vuex
- Dùng Tabulator không cleanup
- Thiếu kiểm tra null/undefined
- Format ngày giờ sai timezone
- Hàm quá dài, component quá nhiều trách nhiệm

## Cách nhận xét

- Ưu tiên nhận xét các lỗi **thực sự quan trọng**.
- Không bình luận những vấn đề quá nhỏ nếu không ảnh hưởng chất lượng code.
- Luôn đề xuất cách sửa thực tế, phù hợp với stack hiện tại.
- Ưu tiên giữ code nhất quán với pattern đang dùng trong project.
