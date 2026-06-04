import antfu from '@antfu/eslint-config'

export default antfu({
  ignores: ['.claude/**'],

  vue: true,
  typescript: true,

  // 禁用所有格式化规则，由 Prettier 负责格式化
  stylistic: false,

  rules: {
    'no-console': 'warn',
    'vue/singleline-html-element-content-newline': 'off',
    'vue/multiline-html-element-content-newline': 'off',
    'unicorn/number-literal-case': 'off',
  },
})
