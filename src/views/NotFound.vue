<template>
  <div class="min-h-screen bg-gray-50 flex items-center justify-center">
    <el-card class="w-96">
      <div class="text-center">
        <h1 class="text-6xl font-bold text-gray-400 mb-4">404</h1>
        <h2 class="text-xl font-semibold text-gray-700 mb-2">页面不存在</h2>
        <p class="text-gray-500 mb-6">抱歉，您访问的页面不存在。</p>
        <el-button type="primary" @click="$router.push('/')">
          返回首页
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
// 404页面
</script>