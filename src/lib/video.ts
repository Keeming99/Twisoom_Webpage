/** Works out which platform a video link belongs to, to label the button. */
export function videoInfo(url?: string | null) {
  if (!url) return null;
  let host = '';
  try { host = new URL(url).hostname.toLowerCase(); } catch { return null; }
  const has = (...ds: string[]) => ds.some((d) => host === d || host.endsWith('.' + d));
  let platform = '';
  if (has('tiktok.com')) platform = 'TikTok';
  else if (has('xiaohongshu.com', 'xhslink.com')) platform = 'RedNote';
  else if (has('instagram.com')) platform = 'Instagram';
  else if (has('youtube.com', 'youtu.be')) platform = 'YouTube';
  else if (has('facebook.com', 'fb.watch')) platform = 'Facebook';
  return { url, platform, label: platform ? `Watch on ${platform}` : 'Watch video' };
}
