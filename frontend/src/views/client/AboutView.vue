<template>
  <div class="mx-auto max-w-4xl space-y-8">
    <div class="rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 p-8 text-white shadow">
      <h1 class="text-3xl font-bold">Giới thiệu Thư viện Online</h1>
      <p class="mt-2 text-sm text-indigo-100 leading-relaxed">
        Hệ thống Đăng ký Mượn Sách Online giúp độc giả tra cứu kho sách theo thời gian thực, đặt mượn trực tuyến
        và theo dõi từng bản sao vật lý minh bạch, nhanh chóng.
      </p>
    </div>

    <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 class="text-xl font-bold text-slate-800">Quy trình Mượn / Trả sách 4 bước</h2>
      <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-xl bg-slate-50 p-4">
          <span class="inline-flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">1</span>
          <h3 class="mt-3 font-semibold text-slate-800">Đăng ký online</h3>
          <p class="mt-1 text-xs text-slate-600">Chọn đầu sách còn bản sao sẵn sàng và gửi yêu cầu mượn.</p>
        </div>
        <div class="rounded-xl bg-slate-50 p-4">
          <span class="inline-flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">2</span>
          <h3 class="mt-3 font-semibold text-slate-800">Thủ thư duyệt (48h)</h3>
          <p class="mt-1 text-xs text-slate-600">Thủ thư gán mã bản sao cụ thể và giữ chỗ trong 48 giờ.</p>
        </div>
        <div class="rounded-xl bg-slate-50 p-4">
          <span class="inline-flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">3</span>
          <h3 class="mt-3 font-semibold text-slate-800">Nhận sách tại quầy</h3>
          <p class="mt-1 text-xs text-slate-600">Đến quầy nhận sách trước hạn giữ chỗ, thời hạn mượn 14 ngày.</p>
        </div>
        <div class="rounded-xl bg-slate-50 p-4">
          <span class="inline-flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">4</span>
          <h3 class="mt-3 font-semibold text-slate-800">Trả sách / Gia hạn</h3>
          <p class="mt-1 text-xs text-slate-600">Gia hạn online hoặc trả sách tại quầy để hoàn tất phiếu.</p>
        </div>
      </div>
    </div>

    <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 class="text-xl font-bold text-slate-800">Nội quy Thư viện</h2>
      <ul class="mt-4 space-y-2.5 text-sm text-slate-600 list-disc pl-5">
        <li>Mỗi độc giả được mượn hoặc đặt chỗ tối đa <strong>3 quyển sách</strong> cùng lúc.</li>
        <li>Thời hạn mượn tiêu chuẩn là <strong>14 ngày</strong> kể từ ngày nhận sách tại quầy.</li>
        <li>Được phép gia hạn tối đa <strong>2 lần</strong>, mỗi lần cộng thêm <strong>7 ngày</strong> (nếu sách chưa quá hạn và không có người chờ).</li>
        <li>Phí phạt trả trễ hạn: <strong>5.000đ / ngày</strong>. Tài khoản có nợ phạt hoặc quá hạn sẽ bị tạm khóa đến khi hoàn tất thanh toán.</li>
        <li>Phí bồi thường hư hỏng/mất sách: Rách nhẹ <strong>20%</strong>, hư hỏng nặng <strong>100%</strong>, mất sách <strong>120%</strong> giá bìa.</li>
      </ul>
    </div>
  </div>
</template>
