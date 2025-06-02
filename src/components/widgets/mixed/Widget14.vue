<template>
  <!--begin::Mixed Widget 14-->
  <div
    :class="widgetClasses"
    class="card theme-dark-bg-body"
    :style="`background-color: ${widgetColor}`"
  >
    <!--begin::Body-->
    <div class="card-body d-flex flex-column">
      <!--begin::Wrapper-->
      <div class="d-flex flex-column mb-7">
        <!--begin::Title-->
        <a href="#" class="text-gray-900 text-hover-primary fw-bold fs-3">{{
          $t("Summary")
        }}</a>
        <!--end::Title-->
      </div>
      <!--end::Wrapper-->

      <!--begin::Row-->
      <div class="flex items-center justify-center gap-4 xl:gap-16 flex-wrap">
        <!-- Users Count -->
        <div class="flex items-center justify-center text-center">
          <!-- Symbol -->
          <div class="w-10 h-10">
            <div class="w-full h-full rounded flex items-center justify-center">
              <KTIcon icon-name="abstract-42" class="text-xl text-gray-900" />
            </div>
          </div>

          <!-- Title -->
          <div>
            <div class="text-2xl font-bold leading-none">
              {{ formatNumber(Number(data.usersCount)) }}
            </div>
            <div class="text-lg text-gray-600 font-semibold">
              {{ $t("usersCount") }}
            </div>
          </div>
        </div>

        <!-- Hair Types Count -->
        <div class="flex items-center justify-center text-center">
          <!-- Symbol -->
          <div class="w-10 h-10">
            <div class="w-full h-full rounded flex items-center justify-center">
              <KTIcon icon-name="abstract-45" class="text-xl text-gray-900" />
            </div>
          </div>

          <!-- Title -->
          <div>
            <div class="text-2xl font-bold leading-none">
              {{ formatNumber(Number(data.hairTypesCount)) }}
            </div>
            <div class="text-lg text-gray-600 font-semibold">
              {{ $t("hairTypesCount") }}
            </div>
          </div>
        </div>

        <!-- Products Count -->
        <div class="flex items-center justify-center text-center">
          <!-- Symbol -->
          <div class="w-10 h-10">
            <div class="w-full h-full rounded flex items-center justify-center">
              <KTIcon icon-name="abstract-21" class="text-xl text-gray-900" />
            </div>
          </div>

          <!-- Title -->
          <div>
            <div class="text-2xl font-bold leading-none">
              {{ formatNumber(Number(data.productsCount)) }}
            </div>
            <div class="text-lg text-gray-600 font-semibold">
              {{ $t("productsCount") }}
            </div>
          </div>
        </div>

        <!-- Moisturizer Count -->
        <div class="flex items-center justify-center text-center">
          <!-- Symbol -->
          <div class="w-10 h-10">
            <div class="w-full h-full rounded flex items-center justify-center">
              <KTIcon icon-name="abstract-44" class="text-xl text-gray-900" />
            </div>
          </div>

          <!-- Title -->
          <div>
            <div class="text-2xl font-bold leading-none">
              {{ formatNumber(Number(data.moisturizerCount)) }}
            </div>
            <div class="text-lg text-gray-600 font-semibold">
              {{ $t("moisturizerCount") }}
            </div>
          </div>
        </div>

        <!-- Tips Count -->
        <div class="flex items-center justify-center text-center">
          <!-- Symbol -->
          <div class="w-10 h-10">
            <div class="w-full h-full rounded flex items-center justify-center">
              <KTIcon icon-name="abstract-45" class="text-xl text-gray-900" />
            </div>
          </div>

          <!-- Title -->
          <div>
            <div class="text-2xl font-bold leading-none">
              {{ formatNumber(Number(data.tipsCount)) }}
            </div>
            <div class="text-lg text-gray-600 font-semibold">
              {{ $t("tipsCount") }}
            </div>
          </div>
        </div>
      </div>
      <!--end::Row-->
    </div>
  </div>
  <!--end::Mixed Widget 14-->
</template>

<script setup>
const props = defineProps({
  widgetClasses: String,
  widgetColor: String,
  data: Object,
});
function formatNumber(num) {
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  } else if (num >= 1_000) {
    return (num / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
  } else {
    return num.toString();
  }
}
</script>
