import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { FooterContact } from '@/components/site/footer-contact';
import { site } from '@/lib/site-content';

function renderContact() {
  render(
    <>
      <FooterContact />
      <button type="button">下一个入口</button>
    </>
  );
  return screen.getByRole('link', { name: '联系我们' });
}

describe('页脚联系二维码', () => {
  it('保留邮件链接，默认隐藏二维码提示', () => {
    const link = renderContact();

    expect(link).toHaveAttribute('href', `mailto:${site.contactEmail}`);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('悬停显示二维码，移开后隐藏', async () => {
    const user = userEvent.setup();
    const link = renderContact();

    await user.hover(link);
    const tooltip = screen.getByRole('tooltip');
    expect(
      within(tooltip).getByRole('img', { name: '联系我们二维码' })
    ).toHaveAttribute('src', '/tpqq.jpg');
    await user.unhover(link);

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('键盘聚焦显示二维码，失焦后隐藏', async () => {
    const user = userEvent.setup();
    const link = renderContact();

    await user.tab();
    expect(link).toHaveFocus();
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    await user.tab();

    expect(screen.getByRole('button', { name: '下一个入口' })).toHaveFocus();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('Escape 关闭悬停提示，重新悬停后可再次打开', async () => {
    const user = userEvent.setup();
    const link = renderContact();

    await user.hover(link);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    await user.unhover(link);
    await user.hover(link);

    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    expect(link).toHaveAttribute('href', `mailto:${site.contactEmail}`);
  });

  it('同时聚焦和悬停时，移开鼠标仍保持显示', async () => {
    const user = userEvent.setup();
    const link = renderContact();

    await user.tab();
    await user.hover(link);
    await user.unhover(link);

    expect(link).toHaveFocus();
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    await user.tab();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('同时聚焦和悬停时，移走焦点仍保持显示', async () => {
    const user = userEvent.setup();
    const link = renderContact();

    await user.hover(link);
    await user.tab();
    await user.tab();

    expect(link).not.toHaveFocus();
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    await user.unhover(link);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });
});
