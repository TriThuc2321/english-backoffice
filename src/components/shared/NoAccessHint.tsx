import { useTranslation } from 'react-i18next';

type NoAccessHintProps = {
  label?: string;
  message: 'teachers' | 'campuses' | 'courses' | 'levels';
};

const NoAccessHint = ({ label, message }: NoAccessHintProps) => {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-1">
      {label && <span className="text-sm font-medium">{label}</span>}
      <p className="text-default-500 text-sm">
        {t(`common.noAccess.${message}`)}
      </p>
    </div>
  );
};

export default NoAccessHint;
