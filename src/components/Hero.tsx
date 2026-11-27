import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectTypedRole, stepTyping } from '../store/portfolioSlice';
import { selectPaused } from '../store/uiSlice';
import { ResumeEmbed } from './ResumeEmbed';
import { PillLink } from './ui';

export function Hero() {
  const dispatch = useAppDispatch();
  const paused = useAppSelector(selectPaused);
  const typedRole = useAppSelector(selectTypedRole);

  useEffect(() => {
    if (paused) return;

    const id = window.setInterval(() => {
      dispatch(stepTyping());
    }, 105);

    return () => window.clearInterval(id);
  }, [dispatch, paused]);

  return (
    <header className="hero" id="home">
      <div>
        <div className="eyebrow">✦ Software engineer · Full stack</div>
        <h1>
          Hi, I&apos;m
          <br />
          <span className="gradient">Rohit Rawat.</span>
        </h1>
        <div className="type" id="type">
          {typedRole}
        </div>
        <p>
          With 4.8+ years of experience, I design and build enterprise
          applications, resilient ASP.NET Core APIs, SQL Server data layers, and
          thoughtful React &amp; Angular web experiences across automotive,
          mortgage, and business platforms.
        </p>
        <div className="actions">
          <PillLink variant="primary" href="#projects">
            Explore my work ↗
          </PillLink>
          <PillLink href="#contact">Get in touch</PillLink>
        </div>
      </div>

      <ResumeEmbed />
    </header>
  );
}
