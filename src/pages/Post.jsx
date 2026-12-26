import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { motion } from 'motion/react';
import { POSTS } from '../data/posts.js';

export default function Post() {
  const { id } = useParams(), post = POSTS.find(p => p.id === id);
  useEffect(() => { if (post) document.title = `${post.title}, Sai Shashank`; }, [post]);
  if (!post) return <Navigate to="/#blog" replace />;
  return (
    <>
      <header className="face fixed inset-x-[max(2.4vw,8px)] top-3 z-20 flex justify-between rounded-[20px] px-5.5 py-1 font-semibold shadow-up"><Link to="/" className="py-2.5 font-extrabold hover:text-red">Sai Shashank</Link><a href="/#blog" className="py-2.5 hover:text-red">All posts</a></header>
      <main className="mx-auto max-w-[760px] px-5 pt-[clamp(120px,18vh,190px)] pb-24">
        <motion.article key={id} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: .6, ease: [.16, 1, .3, 1] }}>
          <p className="mb-3 text-base text-mute">{post.date}</p><h1 className="mb-9 text-[clamp(42px,7vw,84px)] leading-[.98] font-black tracking-tighter text-balance">{post.title}</h1>
          {post.body.map(t => t.startsWith('## ') ? <h2 key={t} className="mt-11 text-[clamp(25px,3vw,33px)] leading-tight font-black tracking-tight">{t.slice(3)}</h2> : <p key={t} className="mt-4.5 text-[clamp(19px,2vw,21px)] leading-relaxed">{t}</p>)}
        </motion.article>
        <nav aria-label="More posts" className="mt-20 grid gap-5 md:grid-cols-2">{POSTS.filter(p => p !== post).map(p => <Link key={p.id} to={'/blog/' + p.id} className="face block rounded-[26px] p-6.5 shadow-up transition hover:-translate-y-1"><b className="mb-1.5 block text-[26px] leading-tight font-extrabold tracking-tight">{p.title}</b>{p.short}</Link>)}</nav>
      </main>
    </>
  );
}
