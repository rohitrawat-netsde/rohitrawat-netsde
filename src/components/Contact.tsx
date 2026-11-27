import { submitInquiryThunk } from '../store/authSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectContactContent } from '../store/portfolioSlice';
import {
  openModal,
  resetContactDraft,
  selectContactDraft,
  updateContactDraft,
} from '../store/uiSlice';
import { Button, Card, Input, TagList } from './ui';

export function Contact() {
  const dispatch = useAppDispatch();
  const contact = useAppSelector(selectContactContent);
  const draft = useAppSelector(selectContactDraft);

  const openDetails = (customIntro?: string) => {
    dispatch(
      openModal({
        eyebrow: '05 / Contact',
        title: contact.modalTitle,
        description: customIntro ?? contact.modalIntro,
        sections: [
          {
            heading: 'Channels & Collaboration',
            items: contact.channels.map(
              (channel) => `${channel.label}: ${channel.value}`,
            ),
          },
        ],
        tags: contact.topics,
        note: contact.modalNote,
      }),
    );
  };

  return (
    <section id="contact" className="reveal">
      <Card className="contact-card">
        <div className="contact-grid">
          <div>
            <div className="eyebrow">06 / Contact</div>
            <h2>{contact.headline}</h2>
            <p>{contact.description}</p>
            <TagList tags={contact.topics} />
            <div className="actions">
              <Button
                variant="primary"
                id="contactButton"
                onClick={() => openDetails()}
              >
                Contact details
              </Button>
            </div>
          </div>

          <form
            className="contact-form"
            onSubmit={(e) => {
              e.preventDefault();
              const sender = draft.name.trim() || 'Guest';
              const emailPart = draft.email.trim()
                ? ` (${draft.email.trim()})`
                : '';
              const topicPart = draft.subject.trim() || 'General collaboration';

              void dispatch(
                submitInquiryThunk({
                  name: draft.name,
                  email: draft.email,
                  subject: draft.subject,
                }),
              );

              openDetails(
                `Prepared inquiry from ${sender}${emailPart} regarding: ${topicPart}.`,
              );
            }}
          >
            <Input
              label="Your Name"
              placeholder="e.g. Alex Morgan"
              value={draft.name}
              onChange={(e) =>
                dispatch(
                  updateContactDraft({ field: 'name', value: e.target.value }),
                )
              }
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="name@company.com"
              value={draft.email}
              onChange={(e) =>
                dispatch(
                  updateContactDraft({ field: 'email', value: e.target.value }),
                )
              }
            />
            <Input
              label="Project or Role Topic"
              placeholder="e.g. .NET + React architecture"
              hint="Previews your inquiry summary and records it for the Admin console."
              value={draft.subject}
              onChange={(e) =>
                dispatch(
                  updateContactDraft({
                    field: 'subject',
                    value: e.target.value,
                  }),
                )
              }
            />
            <div className="actions">
              <Button type="submit" variant="primary" size="sm">
                Preview inquiry ↗
              </Button>
              <Button
                size="sm"
                onClick={() => dispatch(resetContactDraft())}
              >
                Reset
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </section>
  );
}
