<template>
  <div class="card p-5 text-center mt-5 mx-auto" style="max-width: 480px">
    <div class="mb-3" style="font-size: 3.2rem; color: #f59e0b">
      <i class="fas fa-compass"></i>
    </div>
    <h3 class="font-weight-bold text-dark mb-2">404 — Không tìm thấy trang</h3>
    <p class="text-muted mb-4">
      Đường dẫn bạn truy cập không tồn tại hoặc đã bị thay đổi.
    </p>
    <div>
      <router-link to="/" class="btn btn-primary px-4">
        <i class="fas fa-home mr-1"></i> Trở về Trang chủ
      </router-link>
    </div>
  </div>
</template>
