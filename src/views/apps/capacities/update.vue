<template>
  <div v-if="!loading">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      @submit.prevent="onSubmit"
    >
      <div class="modal-body py-10">
        <div
          class="mb-10 flex flex-col items-center justify-center md:flex-row gap-4"
        >
          <div class="w-full" v-for="lang in languages" :key="lang.code">
            <!-- Name -->
            <div class="w-full mb-5">
              <label class="form-label fs-6 fw-bold text-gray-900">{{
                $t(`name.${lang.code}`)
              }}</label>
              <el-form-item :prop="`names.${lang.code}`">
                <el-input
                  class="bg-[var(--bs-gray-100)] border-[var(--bs-gray-100)] rounded-lg"
                  v-model="formData.names[lang.code]"
                  autocomplete="off"
                />
              </el-form-item>
            </div>
          </div>
        </div>
      </div>

      <button
        class="btn btn-lg btn-primary text-center flex justify-center items-center w-full"
        :data-kt-indicator="loading ? 'on' : null"
        type="submit"
      >
        <span v-if="!loading">{{ $t("update") }}</span>
        <span v-if="loading" class="indicator-progress">
          {{ $t("pleaseWait") }}
          <span
            class="spinner-border spinner-border-sm align-middle ms-2"
          ></span>
        </span>
      </button>
    </el-form>

    <el-dialog v-model="dialogVisible">
      <img w-full :src="dialogImageUrl" alt="Preview Image" />
    </el-dialog>
  </div>

  <div v-else class="w-screen h-screen grid place-items-center">
    <span class="loader"></span>
  </div>
</template>

<script setup>
import { ref } from "vue";
import Swal from "sweetalert2";
import { useFetch } from "@vueuse/core";
import { useRouter, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";

const { locale } = useI18n();
const formRef = ref(null);
const dialogImageUrl = ref(null);
const dialogVisible = ref(null);
const loading = ref(false);

const router = useRouter();

const languages = [
  { lang: "arabic", code: "ar" },
  { lang: "english", code: "en" },
];

const formData = ref({
  names: {},
});

const rules = ref({
  names: Object.fromEntries(
    languages.map(({ code }) => [
      code,
      {
        required: true,
        message: `${code} Name is required`,
        min: 4,
        trigger: "blur",
      },
    ]),
  ),
});

const resetForm = () => {
  formRef.value?.resetFields();
  formData.value = {
    names: {},
  };
};

const onSubmit = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return;

    loading.value = true;

    try {
      // Create a new FormData object
      const payload = {
        name: { ar: "", en: "" },
      };

      // Add names and descriptions
      languages.forEach((lang) => {
        payload.name[lang.code] = formData.value.names[lang.code];
      });

      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/capacities/${route.params.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      const data = await response.json();
      loading.value = false;

      if (response.ok && data?.status) {
        Swal.fire({
          text: "capacities added successfully!",
          icon: "success",
          confirmButtonText: "OK",
        });
        resetForm();
        router.push({ name: "apps-capacities-all" });
      } else {
        throw new Error(data.message || "Failed to add capacities.");
      }
    } catch (error) {
      loading.value = false;
      Swal.fire({
        text: error.message || "Something went wrong!",
        icon: "error",
        confirmButtonText: "Retry",
      });
    }
  });
};

const route = useRoute();
const fetchPublisherData = async () => {
  loading.value = true;
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/capacities/${route.params.id}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();

    if (response.ok) {
      const publisherData = data.data;
      formData.value.names = { ...publisherData.name };
      loading.value = false;
    } else {
      throw new Error("Failed to fetch capacities data.");
    }
  } catch (error) {
    Swal.fire("Error", error.message, "error");
    loading.value = false;
  }
};
fetchPublisherData();
</script>
