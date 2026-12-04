<script>
export default {
  props: {
    modelValue: { type: String, default: "" },
    placeholder: {
      type: String,
      default: "Nhập thông tin cần tìm kiếm...",
    },
  },
  emits: ["submit", "update:modelValue"],
  methods: {
    updateModelValue(e) {
      this.$emit("update:modelValue", e.target.value);
    },
    clear() {
      this.$emit("update:modelValue", "");
    },
    submit() {
      this.$emit("submit");
    },
  },
};
</script>

<template>
  <div class="search-box-wrapper">
    <i class="fas fa-search search-icon-left"></i>
    <input
      type="text"
      class="form-control search-input-modern"
      :placeholder="placeholder"
      :value="modelValue"
      @input="updateModelValue"
      @keyup.enter="submit"
    />
    <button
      v-if="modelValue"
      type="button"
      class="search-clear-btn"
      title="Xóa từ khóa"
      @click="clear"
    >
      <i class="fas fa-times-circle"></i>
    </button>
  </div>
</template>

<style scoped>
.search-box-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon-left {
  position: absolute;
  left: 14px;
  color: #94a3b8;
  font-size: 0.88rem;
  pointer-events: none;
}

.search-input-modern {
  padding-left: 38px !important;
  padding-right: 34px !important;
  background-color: #f8fafc;
  border-radius: 10px !important;
}

.search-input-modern:focus {
  background-color: #ffffff;
}

.search-clear-btn {
  position: absolute;
  right: 10px;
  border: none;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
  padding: 2px 4px;
}

.search-clear-btn:hover {
  color: #475569;
}
</style>
