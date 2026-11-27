import { useAppDispatch, useAppSelector } from '../store/hooks';
import { closeModal, selectModalDetail } from '../store/uiSlice';
import { DetailList, Modal, TagList } from './ui';

export function DetailsDialog() {
  const dispatch = useAppDispatch();
  const detail = useAppSelector(selectModalDetail);

  return (
    <Modal
      id="details"
      open={Boolean(detail)}
      onClose={() => dispatch(closeModal())}
      eyebrow={detail?.eyebrow}
      title={detail?.title ?? ''}
      description={detail?.description ?? ''}
    >
      {detail?.hinglishDoc ? (
        <div className="modal-section">
          <h3>Hinglish Explanation</h3>
          <p className="blog-modal-text">{detail.hinglishDoc}</p>
        </div>
      ) : null}

      {detail?.codeExample ? (
        <div className="modal-section">
          <h3>Code Example</h3>
          <pre className="blog-code-block blog-code-full">
            <code>{detail.codeExample}</code>
          </pre>
        </div>
      ) : null}

      {detail?.sections?.map((section) => (
        <div className="modal-section" key={section.heading}>
          <h3>{section.heading}</h3>
          <DetailList items={section.items} />
        </div>
      ))}

      {detail?.tags && detail.tags.length > 0 ? (
        <div className="modal-section">
          <h3>Technology &amp; Focus</h3>
          <TagList tags={detail.tags} />
        </div>
      ) : null}

      {detail?.note ? <p className="modal-note">{detail.note}</p> : null}
    </Modal>
  );
}
