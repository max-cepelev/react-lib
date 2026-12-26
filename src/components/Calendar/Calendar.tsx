import clsx from 'clsx';
import {
	ChevronDownIcon,
	ChevronLeftIcon,
	ChevronRightIcon,
	ChevronUpIcon,
} from 'lucide-react';
import {
	type CaptionLabelProps,
	type ChevronProps,
	DayPicker,
	type NextMonthButtonProps,
	type PreviousMonthButtonProps,
	type PropsBase,
	type PropsMulti,
	type PropsMultiRequired,
	type PropsRange,
	type PropsRangeRequired,
	type PropsSingle,
	type PropsSingleRequired,
} from 'react-day-picker';
import { ru } from 'react-day-picker/locale';
import { Button } from '../Button';
import { Typography } from '../Typography';
import { DayButton } from './DayButton';
import { Dropdown } from './Dropdown';
import * as styles from './styles.css';

export type {
	PropsBase,
	PropsMulti,
	PropsMultiRequired,
	PropsRange,
	PropsRangeRequired,
	PropsSingle,
	PropsSingleRequired,
};

export type CalendarProps = PropsBase &
	(
		| PropsSingle
		| PropsSingleRequired
		| PropsMulti
		| PropsMultiRequired
		| PropsRange
		| PropsRangeRequired
		| {
				mode?: undefined;
				required?: undefined;
		  }
	);

const PreviousMonthButton = ({
	className,
	color,
	...props
}: PreviousMonthButtonProps) => (
	<Button
		className={clsx(styles.monthButton, className)}
		variant="ghost"
		{...props}
	/>
);

const NextMonthButton = ({
	className,
	color,
	...props
}: NextMonthButtonProps) => (
	<Button
		className={clsx(styles.monthButton, className)}
		variant="ghost"
		{...props}
	/>
);

const CaptionLabel = ({ className, color, ...props }: CaptionLabelProps) => (
	<Typography transform="capitalize" className={className} {...props} />
);

const Chevron = ({
	className,
	orientation = 'left',
	size = 16,
	style,
}: ChevronProps) => {
	const Icon = {
		down: ChevronDownIcon,
		left: ChevronLeftIcon,
		right: ChevronRightIcon,
		up: ChevronUpIcon,
	}[orientation];

	return (
		<Icon
			aria-hidden="true"
			className={clsx(styles.chevron, className)}
			size={size}
			style={style}
		/>
	);
};

export const Calendar = ({
	className,
	classNames,
	components,
	locale = ru,
	showOutsideDays = true,
	...props
}: CalendarProps) => {
	return (
		<DayPicker
			{...props}
			className={className}
			locale={locale}
			showOutsideDays={showOutsideDays}
			classNames={{
				...classNames,
				month: clsx(styles.month, classNames?.month),
				months: clsx(styles.months, classNames?.months),
				nav: clsx(styles.nav, classNames?.nav),
				month_caption: clsx(styles.monthCaption, classNames?.month_caption),
				dropdown: clsx(styles.dropdownNav, classNames?.dropdown),
				dropdowns: clsx(styles.dropdowns, classNames?.dropdowns),
			}}
			components={{
				Chevron,
				DayButton,
				Dropdown,
				PreviousMonthButton,
				NextMonthButton,
				CaptionLabel,
				...components,
			}}
		/>
	);
};
