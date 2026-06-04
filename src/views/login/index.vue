<script setup lang="ts">
const router = useRouter()
const route = useRoute()
const token = useAuthorization()

function handleLogin() {
  token.value = 'dev-token'
  const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
  router.replace(redirect)
}
</script>

<template>
  <section class="min-h-screen grid place-items-center px-6">
    <div class="w-full max-w-[380px]">
      <p class="text-sm tracking-[0.18em] text-cyan-300 uppercase">
        Screen Console
      </p>
      <h1 class="mt-4 text-3xl font-semibold text-white">
        可视化大屏登录
      </h1>
      <p class="mt-3 text-sm leading-6 text-slate-300">
        登录页使用独立布局，不参与大屏缩放，方便后续接入真实认证流程。
      </p>

      <form class="mt-8 space-y-4" @submit.prevent="handleLogin">
        <label class="block">
          <span class="text-sm text-slate-300">账号</span>
          <input
            class="mt-2 h-11 w-full rounded border border-slate-700 bg-slate-900 px-3 text-sm text-white outline-none transition focus:border-cyan-300"
            type="text"
            autocomplete="username"
            value="admin"
          >
        </label>

        <label class="block">
          <span class="text-sm text-slate-300">密码</span>
          <input
            class="mt-2 h-11 w-full rounded border border-slate-700 bg-slate-900 px-3 text-sm text-white outline-none transition focus:border-cyan-300"
            type="password"
            autocomplete="current-password"
            value="123456"
          >
        </label>

        <button
          class="h-11 w-full rounded bg-cyan-400 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200"
          type="submit"
        >
          登录
        </button>
      </form>
    </div>
  </section>
</template>
