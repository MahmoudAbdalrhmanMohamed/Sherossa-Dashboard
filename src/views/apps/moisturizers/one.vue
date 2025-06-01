<template>
  <!--begin::Layout-->
  <div class="flex flex-col">
    <!--begin::Sidebar-->
    <div v-if="product" class="flex-column flex-lg-row-auto w-full mb-10">
      <!--begin::Card-->
      <div class="card mb-5 mb-xl-8">
        <!--begin::Card body-->
        <div class="card-body pt-15">
          <!--begin::Summary-->
          <div class="d-flex flex-center flex-column mb-5">
            <!--begin::Avatar-->
            <div class="symbol symbol-100px symbol-circle mb-7">
              <img
                v-if="product.image"
                :src="product.image"
                alt="Product image"
                class="rounded-full w-[100px] h-[100px] object-cover"
                @error="product.image = '/media/clubs/default-club.png'"
              />
              <div
                v-else
                class="rounded-full w-[100px] h-[100px] bg-gray-200 flex items-center justify-center"
              >
                <span class="text-gray-500">No Image</span>
              </div>
            </div>
            <!--end::Avatar-->

            <!--begin::Name-->
            <h2 class="fs-3 text-gray-800 text-wrap break-all fw-bold mb-1">
              {{ product.name[locale] }}
            </h2>
            <!--end::Name-->

            <!--begin::Type-->
            <div class="badge badge-light-primary mt-2">
              {{ $t(product.type) }}
            </div>
            <!--end::Type-->
          </div>
          <!--end::Summary-->

          <!--begin::Details toggle-->
          <div class="d-flex flex-stack fs-4 py-3">
            <div
              class="fw-bold rotate collapsible"
              role="button"
              @click="toggleDetails"
            >
              {{ $t("details") }}
              <span class="ms-2" :class="{ 'rotate-180': isDetailsOpen }">
                <KTIcon icon-name="down" icon-class="fs-3" />
              </span>
            </div>
          </div>
          <!--end::Details toggle-->

          <!--begin::Details content-->
          <div v-if="isDetailsOpen" id="kt_product_details">
            <div class="py-5 fs-6">
              <!--begin::ID-->
              <div class="fw-bold mt-3">{{ $t("id") }}</div>
              <div class="text-gray-600">ID-{{ product.id }}</div>
              <!--end::ID-->

              <!--begin::Company-->
              <div class="fw-bold mt-5">{{ $t("company") }}</div>
              <div class="d-flex items-center gap-3 mt-2">
                <img
                  v-if="product.company?.image"
                  :src="product.company.image"
                  class="w-8 h-8 rounded-full object-cover"
                  @error="
                    product.company.image = '/media/clubs/default-club.png'
                  "
                />
                <span class="text-gray-600">{{
                  product.company?.name || "N/A"
                }}</span>
              </div>
              <!--end::Company-->

              <!--begin::Hair Types-->
              <div class="fw-bold mt-5">{{ $t("products") }}</div>
              <div class="d-flex flex-wrap gap-2 mt-2">
                <div
                  v-for="hairType in product.products"
                  :key="hairType.id"
                  class="badge badge-light-primary d-flex items-center gap-2"
                >
                  <img
                    v-if="hairType.image"
                    :src="hairType.image"
                    @error="hairType.image = '/media/clubs/default-club.png'"
                    class="w-6 h-6 rounded-full object-cover"
                  />
                  <span>{{ hairType.name }}</span>
                </div>
                <span
                  v-if="product.products.length === 0"
                  class="text-gray-600"
                >
                  {{ $t("no_products") }}
                </span>
              </div>
              <!--end::Hair Types-->
            </div>
          </div>
          <!--end::Details content-->
        </div>
        <!--end::Card body-->
      </div>

      <!--begin::Description Card-->
      <div class="card mb-5 mb-xl-8">
        <!--begin::Card body-->
        <div class="card-body pt-15">
          <div class="d-flex flex-stack fs-4 py-3">
            <div
              class="fw-bold rotate collapsible"
              role="button"
              @click="toggleDescription"
            >
              {{ $t("description") }}
              <span class="ms-2" :class="{ 'rotate-180': isDescriptionOpen }">
                <KTIcon icon-name="down" icon-class="fs-3" />
              </span>
            </div>
          </div>
          <!--end::Details toggle-->

          <!--begin::Description content-->
          <div v-if="isDescriptionOpen" id="kt_product_description">
            <div
              v-html="product.description[locale]"
              class="py-5 fs-6 text-gray-600"
            ></div>
          </div>
          <!--end::Description content-->
        </div>
        <!--end::Card body-->
      </div>
      <!--end::Description Card-->
    </div>
    <!--end::Sidebar-->

    <!--begin::Loading State-->
    <div v-else class="w-full h-screen grid place-items-center">
      <span class="loader"></span>
    </div>
    <!--end::Loading State-->
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import { useFetch } from "@vueuse/core";

const { locale } = useI18n();
const route = useRoute();

// Reactive state for collapsible sections
const isDetailsOpen = ref(true);
const isDescriptionOpen = ref(true);

// Product data
const product = ref(null);
const loading = ref(false);

// Toggle functions
const toggleDetails = () => {
  isDetailsOpen.value = !isDetailsOpen.value;
};

const toggleDescription = () => {
  isDescriptionOpen.value = !isDescriptionOpen.value;
};

// Fetch product data
const fetchProduct = async () => {
  loading.value = true;
  try {
    const { data } = await useFetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/moisturizers/${route.params.id}`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    ).json();

    if (data.value?.status) {
      product.value = data.value.data;
    } else {
      throw new Error(data.value?.message || "Failed to fetch product");
    }
  } catch (error) {
    console.error("Error fetching product:", error);
    // You might want to show an error notification here
  } finally {
    loading.value = false;
  }
};

// Fetch initial data
fetchProduct();
</script>

<style scoped>
/* Custom styles for the product show page */
.symbol {
  display: flex;
  align-items: center;
  justify-content: center;
}

.badge {
  padding: 0.35rem 0.65rem;
  font-size: 0.75rem;
}

.rotate-180 {
  transform: rotate(180deg);
  transition: transform 0.3s ease;
}

/* Loading spinner */
.loader {
  width: 48px;
  height: 48px;
  border: 5px solid #f3f3f3;
  border-top: 5px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>
