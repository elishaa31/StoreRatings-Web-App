import { Settings } from '@mui/icons-material';
import { Divider, IconButton } from '@mui/material';
import { Checkbox, Dropdown, MenuProps, Table, TableColumnsType } from 'antd';
import { AnyObject } from 'antd/es/_util/type';
import { TableRowSelection } from 'antd/es/table/interface';
import { useEffect, useState } from 'react';
import './GenTable.css'

interface GeneralTableProps {
    loading?: boolean
    rows: any[] | undefined
    columns: TableColumnsType<any> | undefined
    totalRecords: number
    page: number,
    pageSize?: number,
    onPaginationChange: (page: number, pageSize: number) => void
    onSelectionChanges?: (ids: number[]) => void
    rowClassName?: (record: any, index: number) => string
    footer?: boolean
    fullHeight?: boolean
    tableName?: string
}

function GeneralTable({ 
    loading, 
    rows, 
    columns, 
    totalRecords, 
    page, 
    pageSize = 10, 
    footer, 
    fullHeight, 
    tableName, 
    onSelectionChanges, 
    onPaginationChange, 
    rowClassName 
}: GeneralTableProps) {

    const [checkedList, setCheckedList] = useState(columns?.filter(item => !item.hidden)?.map((item) => item.key) ?? []);
    const [open, setOpen] = useState(false);
    const [tableCols, setTableCols] = useState<any[]>([]);

    let rowSelection: TableRowSelection<AnyObject> | undefined;
    if (onSelectionChanges) {
        rowSelection = {
            type: 'checkbox',
            onChange: (selectedRowKeys) => {
                onSelectionChanges(selectedRowKeys as number[]);
            },
            getCheckboxProps: (record) => {
                return { name: record.id }
            },
        }
    }





    useEffect(() => {
        setTableCols(columns?.map((item: any) => ({
            ...item,
            hidden: !checkedList.includes(item.key as string),
        })) ?? []);
    }, [columns, checkedList]);

    useEffect(() => {
        setCheckedList(columns?.filter(item => !item.hidden)?.map((item) => item.key) ?? []);
    }, [columns]);

    const handleOpenChange = (flag: boolean, info: { source: 'menu' | 'trigger' }) => {
        if (info.source === 'trigger') setOpen(flag);
    };

    const handleColumnsSelection = (key: string) => {
        const newSelected = checkedList.includes(key) ? checkedList.filter((item) => item !== key) : [...checkedList, key];
        setCheckedList(newSelected);
    }

    const items: MenuProps['items'] = columns?.map((column: any) => {
        const title = typeof column.title === 'string' ? column.title : column.key;
        return {
            key: column.dataIndex,
            label: <Checkbox checked={checkedList.includes(column.key)} onChange={() => handleColumnsSelection(column.key)}>{title}</Checkbox>
        }
    })

    return (
        <Table
            loading={loading}
            style={{ 
                borderRadius: 20,
                width: '100%',
                height: '100%'
            }}
            dataSource={rows}
            columns={tableCols}
            pagination={{
                position: ['bottomRight'],
                current: page,
                total: totalRecords,
                pageSize: pageSize,
                pageSizeOptions: [5, 10, 20, 50, 100],
                simple: true,
                showSizeChanger: true,
                onChange: onPaginationChange,
            }}
            rowClassName={rowClassName}
            rowSelection={rowSelection}
            scroll={{ y: 400, x: 'max-content' }}
            footer={footer ? () => (
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Dropdown
                        menu={{ items }}
                        placement="bottomLeft"
                        open={open}
                        onOpenChange={handleOpenChange}
                        trigger={['click']}
                    >
                        <IconButton sx={{ marginLeft: 'auto' }}><Settings /></IconButton>
                    </Dropdown>
                </div>
            ) : undefined}
        />
    )
}

export default GeneralTable;
