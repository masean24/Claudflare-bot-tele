export const isAdmin = (ctx, adminId) => {
  const userId = ctx.from?.id?.toString();
  return userId === adminId.toString();
};

export const requireAdmin = (adminId) => async (ctx, next) => {
  if (!isAdmin(ctx, adminId)) {
    await ctx.reply('Unauthorized.');
    return;
  }
  await next();
};
