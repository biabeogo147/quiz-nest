import { useState } from 'react'
import { Link } from 'react-router'
import bird from '@/components/stitch/bird.svg'
import { SymbolIcon as Icon } from '@/components/stitch/SymbolIcon'
import { useLayout } from '@/hooks/use-layout'

export function Bird() {
  return (
    <div className="s-round s-bird">
      <img src={bird} alt="" />
    </div>
  )
}

export default function Welcome() {
  const [open, show] = useState(1)
  const layout = useLayout(),
    mobile = layout === 'mobile'
  const steps = [
    [
      'description',
      'Tạo tệp Markdown',
      <>
        Lưu tệp .md ở dạng UTF-8. Đầu tệp ghi <code>schema_version: "1.0"</code>, <code>id</code>,{' '}
        <code>title</code> và môn học tùy chọn <code>subject</code> giữa hai dòng <code>---</code>.
      </>,
    ],
    [
      'checklist',
      'Viết câu hỏi và đáp án',
      <>
        Mỗi câu bắt đầu bằng một mã riêng như <code>## Q001</code>. Dòng tiếp theo ghi{' '}
        <code>type: single</code> hoặc <code>type: multiple</code>. Dùng <code>- [x] A.</code> cho
        đáp án đúng và <code>- [ ] B.</code> cho đáp án sai. Giữ mã đi cùng nội dung khi đảo thứ tự.
      </>,
    ],
    [
      'image',
      'Đính kèm hình ảnh',
      <>
        Chèn ảnh bằng cú pháp <code>![Mô tả](./ten-anh.png)</code>. Khi nhập đề, chọn cùng lúc các
        tệp ảnh đi kèm để hệ thống tự kiểm tra và gắn vào từng câu hỏi.
      </>,
    ],
  ] as const
  return (
    <div className="s-home s-welcome">
      <article className="s-card s-hero">
        <div className="s-line">
          <Bird />
          <div>
            <h2 className={mobile ? 's-headline-md' : 's-headline-lg'}>Chào bạn!</h2>
            <p className={mobile ? 's-body-md' : 's-body-lg'}>
              {layout === 'desktop'
                ? 'Mở thư viện để nhập bộ đề đầu tiên từ tệp Markdown hoặc dán trực tiếp.'
                : 'Mở thư viện để nhập bộ đề đầu tiên.'}
            </p>
          </div>
        </div>
        <Link className="s-btn s-primary s-title-md" to="/library">
          Mở thư viện <Icon name="arrow_forward" />
        </Link>
      </article>
      <section className="s-stack">
        <h2 className={mobile ? 's-title-lg' : 's-headline-md'}>Chuẩn bị bộ đề</h2>
        <div className="s-card s-guide">
          {steps.map(([icon, label, body], i) => (
            <div key={label}>
              <button
                type="button"
                className="s-line s-title-md"
                aria-expanded={open === i}
                aria-controls={'guide-' + i}
                onClick={() => show(open === i ? -1 : i)}
              >
                <span className="s-round s-soft">
                  <Icon name={icon} size={mobile ? 18 : 20} />
                </span>
                {label}
                <span className="ml-auto">
                  <Icon name={open === i ? 'expand_less' : 'expand_more'} />
                </span>
              </button>
              <div id={'guide-' + i} hidden={open !== i}>
                {body}
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="s-stack">
        <h2 className={mobile ? 's-title-lg' : 's-headline-md'}>Góc học tập</h2>
        <div className="s-shortcuts">
          {(
            [
              ['/quiz', 'menu_book', 'Bài đang làm', 'Chưa có bài làm dở', 's-gold'],
              ['/review', 'bookmark', 'Ôn tập', 'Mở sau khi nhập bộ đề', 's-mint'],
            ] as const
          ).map(([url, icon, title, sub, color]) => (
            <Link className={'s-card s-line ' + color} key={url} to={url}>
              <span className="s-round">
                <Icon name={icon} />
              </span>
              <div>
                <span className="s-title-md">{title}</span>
                {!mobile && <div>{sub}</div>}
              </div>
              {!mobile && (
                <span className="ml-auto">
                  <Icon name="arrow_forward" />
                </span>
              )}
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
